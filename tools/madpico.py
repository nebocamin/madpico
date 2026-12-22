#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Manage the pages of a madpico node over USB serial.

Only the pages directory and the announce stamp are touched; the node
identity and everything else in the Pico's flash stay untouched. Requires
pyserial (pip install pyserial).

Examples:
  madpico.py ls
  madpico.py put mypage.mu                 # uploads as /page/mypage.mu
  madpico.py put local.mu sub/remote.mu    # uploads as /page/sub/remote.mu
  madpico.py get index.mu                  # downloads to ./index.mu
  madpico.py getall ./backup               # download all pages
  madpico.py rm old.mu
  madpico.py sync ./pages --delete         # mirror a local directory
  madpico.py df
  madpico.py stamp                         # compute and store the announce stamp

Announce stamp: since RNS 1.6.2, nodes ignore announces without a
proof-of-work stamp. It only depends on the node's identity, so "stamp"
computes it once on this computer (a few seconds to minutes, all CPU cores)
and stores it on the Pico. Needed again only if the node identity changes.
"""
import argparse
import glob
import hashlib
import multiprocessing
import os
import sys
import time
import zlib

try:
    import serial
except ImportError:
    sys.exit("pyserial is required: pip install pyserial")


class ProtocolError(Exception):
    pass


class Node:
    def __init__(self, port, verbose=False):
        self.ser = serial.Serial(port, 115200, timeout=0.2)
        self.ser.dtr = True
        self.verbose = verbose
        self.buf = b""
        time.sleep(0.2)
        self.ser.reset_input_buffer()
        # Terminate any partial command line on the node
        self.ser.write(b"\n")

    def close(self):
        self.ser.close()

    def _fill(self, deadline):
        data = self.ser.read(4096)
        if data:
            self.buf += data
        elif time.time() > deadline:
            raise ProtocolError("timeout waiting for the node")

    def read_line(self, timeout=10.0):
        """Returns the next protocol line (starting with '!'), skipping log output."""
        deadline = time.time() + timeout
        while True:
            nl = self.buf.find(b"\n")
            if nl < 0:
                self._fill(deadline)
                continue
            line = self.buf[:nl].rstrip(b"\r").decode("utf-8", "replace")
            self.buf = self.buf[nl + 1:]
            if line.startswith("!"):
                return line
            if self.verbose and line:
                print(f"  [node] {line}", file=sys.stderr)

    def read_exact(self, n, timeout=30.0):
        deadline = time.time() + timeout
        while len(self.buf) < n:
            self._fill(deadline)
        data, self.buf = self.buf[:n], self.buf[n:]
        return data

    def command(self, line):
        self.ser.write(("!" + line + "\n").encode())
        self.ser.flush()

    @staticmethod
    def check_ok(line):
        if line.startswith("!err"):
            raise ProtocolError(line[5:] or "error")
        if not line.startswith("!ok"):
            raise ProtocolError(f"unexpected response: {line}")
        return line[4:]

    # --- commands --------------------------------------------------------
    def ping(self):
        self.command("ping")
        return self.check_ok(self.read_line())

    def ls(self):
        self.command("ls")
        files = {}
        while True:
            line = self.read_line(timeout=30)
            if line.startswith("!file "):
                _, size, crc, path = line.split(" ", 3)
                files[path] = (int(size), int(crc, 16))
                continue
            self.check_ok(line)
            return files

    def df(self):
        self.command("df")
        used, total = self.check_ok(self.read_line()).split()
        return int(used), int(total)

    def put(self, remote, data):
        crc = zlib.crc32(data) & 0xFFFFFFFF
        self.command(f"put {remote} {len(data)} {crc:08x}")
        line = self.read_line()
        if line != "!ready":
            self.check_ok(line)
            raise ProtocolError(f"unexpected response: {line}")
        # Send in chunks; USB CDC applies flow control
        for i in range(0, len(data), 1024):
            self.ser.write(data[i:i + 1024])
        self.ser.flush()
        self.check_ok(self.read_line(timeout=30))

    def get(self, remote):
        self.command(f"get {remote}")
        line = self.read_line()
        if not line.startswith("!data "):
            self.check_ok(line)
            raise ProtocolError(f"unexpected response: {line}")
        _, size, crc = line.split()
        data = self.read_exact(int(size))
        self.check_ok(self.read_line())
        if zlib.crc32(data) & 0xFFFFFFFF != int(crc, 16):
            raise ProtocolError("crc mismatch")
        return data

    def rm(self, remote):
        self.command(f"rm {remote}")
        self.check_ok(self.read_line())

    def stampinfo(self):
        """Returns (material, state, bits); state is "none", "valid" or "invalid"."""
        self.command("stampinfo")
        fields = self.check_ok(self.read_line()).split()
        if not fields:
            raise ProtocolError("no stamp support, update the firmware")
        bits = int(fields[2]) if len(fields) > 2 else 0
        return bytes.fromhex(fields[0]), fields[1], bits

    def store_stamp(self, stamp):
        self.command(f"stamp {stamp.hex()}")
        return int(self.check_ok(self.read_line()))


# --- Announce stamp ----------------------------------------------------------
# RNS 1.6.2 announce stamps: 14 bytes such that SHA-256(material + stamp) is
# below a target, material = destination hash + public key + name hash.
# Nodes require a value of 23.5 by default; like Python RNS, we mine for 25,
# i.e. at least 25 leading zero bits.
STAMP_SIZE = 14
STAMP_BITS = 25
REQUIRED_VALUE = 23.5
_CHUNK = 1 << 18


def _mine_chunk(job):
    material, bits, prefix = job
    base = hashlib.sha256(material)
    limit = 1 << (256 - bits)
    for counter in range(_CHUNK):
        stamp = prefix + counter.to_bytes(STAMP_SIZE - len(prefix), "big")
        h = base.copy()
        h.update(stamp)
        digest = h.digest()
        if digest[0] == 0 and digest[1] == 0 and int.from_bytes(digest, "big") < limit:
            return stamp, counter + 1
    return None, _CHUNK


def leading_zero_bits(material, stamp):
    value = int.from_bytes(hashlib.sha256(material + stamp).digest(), "big")
    return 256 - value.bit_length()


def mine_stamp(material, bits=STAMP_BITS):
    """Returns (stamp, tries, seconds), using all CPU cores."""
    start = time.time()
    tries = 0
    progress = sys.stderr.isatty()
    with multiprocessing.Pool() as pool:
        # Rounds of a few chunks per core: Pool would read an endless job
        # generator completely, so it only gets finite lists
        batch = 4 * (os.cpu_count() or 1)
        while True:
            jobs = [(material, bits, os.urandom(6)) for _ in range(batch)]
            for stamp, n in pool.imap_unordered(_mine_chunk, jobs):
                tries += n
                if stamp is not None:
                    pool.terminate()
                    if progress:
                        print(file=sys.stderr)
                    return stamp, tries, time.time() - start
                if progress:
                    print(f"\r  {tries / 1e6:.0f} M tries, {time.time() - start:.0f} s",
                          end="", file=sys.stderr)


def check_with_rns(material, stamp):
    """Cross-checks the stamp with Python RNS, if RNS 1.6.2+ is installed."""
    try:
        from RNS.Stamps import stamp_valid, stamp_value
    except ImportError:
        return None
    return stamp_valid(stamp, REQUIRED_VALUE, material), stamp_value(material, stamp)


def local_files(directory):
    files = {}
    for path in sorted(glob.glob(os.path.join(directory, "**", "*"), recursive=True)):
        if not os.path.isfile(path):
            continue
        rel = os.path.relpath(path, directory).replace(os.sep, "/")
        if any(part.startswith(".") for part in rel.split("/")):
            continue
        files[rel] = path
    return files


def main():
    ap = argparse.ArgumentParser(description="Manage pages on a madpico node over USB serial.")
    ap.add_argument("--port", default=os.environ.get("MADPICO_PORT", "/dev/ttyACM0"),
                    help="serial port (default: $MADPICO_PORT or /dev/ttyACM0)")
    ap.add_argument("-v", "--verbose", action="store_true", help="show node log output")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("ls", help="list pages")
    sub.add_parser("df", help="show flash usage")
    sub.add_parser("ping", help="check the connection")
    p = sub.add_parser("put", help="upload a page")
    p.add_argument("local")
    p.add_argument("remote", nargs="?")
    p = sub.add_parser("get", help="download a page")
    p.add_argument("remote")
    p.add_argument("local", nargs="?")
    p = sub.add_parser("getall", help="download all pages into a local directory")
    p.add_argument("directory")
    p = sub.add_parser("rm", help="delete a page")
    p.add_argument("remote")
    p = sub.add_parser("sync", help="upload changed pages from a local directory")
    p.add_argument("directory")
    p.add_argument("--delete", action="store_true", help="delete pages that don't exist locally")
    p.add_argument("-n", "--dry-run", action="store_true", help="only show what would happen")
    p = sub.add_parser("stamp", help="compute and store the announce stamp (RNS 1.6.2+)")
    p.add_argument("--force", action="store_true", help="compute a new stamp even if the node has a valid one")
    args = ap.parse_args()

    node = Node(args.port, verbose=args.verbose)
    try:
        if args.cmd == "ping":
            print(node.ping())
        elif args.cmd == "ls":
            files = node.ls()
            for path, (size, crc) in sorted(files.items()):
                print(f"{size:8d}  {crc:08x}  /page/{path}")
            print(f"{len(files)} page(s)")
        elif args.cmd == "df":
            used, total = node.df()
            print(f"{used} / {total} bytes used ({100 * used / total:.1f}%)")
        elif args.cmd == "put":
            remote = args.remote or os.path.basename(args.local)
            with open(args.local, "rb") as f:
                data = f.read()
            node.put(remote, data)
            print(f"uploaded {args.local} -> /page/{remote} ({len(data)} bytes)")
        elif args.cmd == "get":
            data = node.get(args.remote)
            local = args.local or os.path.basename(args.remote)
            with open(local, "wb") as f:
                f.write(data)
            print(f"downloaded /page/{args.remote} -> {local} ({len(data)} bytes)")
        elif args.cmd == "getall":
            files = node.ls()
            for path in sorted(files):
                local = os.path.join(args.directory, *path.split("/"))
                os.makedirs(os.path.dirname(local) or args.directory, exist_ok=True)
                data = node.get(path)
                with open(local, "wb") as f:
                    f.write(data)
                print(f"downloaded /page/{path} -> {local} ({len(data)} bytes)")
            print(f"{len(files)} page(s)")
        elif args.cmd == "rm":
            node.rm(args.remote)
            print(f"deleted /page/{args.remote}")
        elif args.cmd == "sync":
            remote = node.ls()
            local = local_files(args.directory)
            uploaded = unchanged = deleted = 0
            for rel, path in local.items():
                with open(path, "rb") as f:
                    data = f.read()
                crc = zlib.crc32(data) & 0xFFFFFFFF
                if rel in remote and remote[rel] == (len(data), crc):
                    unchanged += 1
                    continue
                print(f"{'would upload' if args.dry_run else 'upload'} /page/{rel} ({len(data)} bytes)")
                if not args.dry_run:
                    node.put(rel, data)
                uploaded += 1
            if args.delete:
                for rel in sorted(set(remote) - set(local)):
                    print(f"{'would delete' if args.dry_run else 'delete'} /page/{rel}")
                    if not args.dry_run:
                        node.rm(rel)
                    deleted += 1
            print(f"{uploaded} uploaded, {unchanged} unchanged, {deleted} deleted")
        elif args.cmd == "stamp":
            material, state, bits = node.stampinfo()
            print(f"node {material[:16].hex()}: stamp {state}" + (f" ({bits} bits)" if state != "none" else ""))
            if state == "valid" and not args.force:
                print("nothing to do (use --force to compute a new one)")
                return
            print(f"computing stamp ({STAMP_BITS} bits, about {2 ** STAMP_BITS / 1e6:.0f} M tries "
                  f"on average, {os.cpu_count()} cores) ...")
            stamp, tries, seconds = mine_stamp(material)
            print(f"found after {tries / 1e6:.1f} M tries in {seconds:.0f} s: {stamp.hex()} "
                  f"({leading_zero_bits(material, stamp)} bits)")
            checked = check_with_rns(material, stamp)
            if checked is not None:
                valid, value = checked
                print(f"Python RNS: {'valid' if valid else 'INVALID'}, value {value}")
                if not valid:
                    sys.exit("error: RNS rejects the stamp, not storing it")
            print(f"stored on the node ({node.store_stamp(stamp)} bits), the node announces now")
    except ProtocolError as e:
        sys.exit(f"error: {e}")
    finally:
        node.close()


if __name__ == "__main__":
    main()
