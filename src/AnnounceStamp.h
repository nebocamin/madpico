// SPDX-License-Identifier: Apache-2.0
//
// Announce stamp (proof-of-work) for RNS 1.6.2 and later.
//
// Since RNS 1.6.2, nodes drop announces that carry no valid destination
// stamp. The stamp only depends on the destination hash, the public key and
// the name hash, so it is computed once on a PC (tools/madpico.py stamp),
// uploaded over USB serial and stored in LittleFS. The Pico only checks it,
// which takes a single SHA-256.
//
// A stamped announce appends this extension to the signed app_data:
//
//   0xC1  flags (0x00)  stamp (14 bytes)  link cost (fraction byte, integer byte)
//
// The announced link cost is 0: clients open links without proof-of-work,
// and the Pico doesn't have to check link request stamps.
//
// Serial commands (lines starting with '!', like FileTransfer.h):
//
//   !stampinfo        -> !ok <material_hex> none|valid <bits>|invalid <bits>
//   !stamp <hex>      -> !ok <bits> | !err <message>
#pragma once

#include <Arduino.h>
#include <LittleFS.h>

#include <microReticulum.h>

#include <string>

namespace madpico {

class AnnounceStamp {

public:
	static constexpr const char* PATH = "/announce_stamp";
	static constexpr size_t STAMP_SIZE = 14;
	// RNS 1.6.2 requires a stamp value of 23.5 by default. A hash with 24
	// leading zero bits is below that target; tools/madpico.py mines for 25,
	// like Python RNS does for its own announces.
	static constexpr int MIN_BITS = 24;

	enum class State { NONE, VALID, INVALID };

	// Loads and checks the stored stamp for this destination
	void load(const RNS::Destination& destination, const RNS::Identity& identity,
			const char* app_name, const char* aspects) {
		_material = destination.hash();
		_material.append(identity.get_public_key());
		_material.append(RNS::Destination::name_hash(app_name, aspects));

		_stamp = {};
		_bits = 0;
		_state = State::NONE;

		fs::File f = LittleFS.open(PATH, "r");
		if (!f) return;
		uint8_t buf[STAMP_SIZE];
		size_t n = f.read(buf, sizeof(buf));
		f.close();
		set(RNS::Bytes(buf, n));
	}

	State state() const { return _state; }
	bool valid() const { return _state == State::VALID; }
	int bits() const { return _bits; }
	const RNS::Bytes& material() const { return _material; }

	// The extension appended to the announce app_data (empty without a valid stamp)
	RNS::Bytes extension() const {
		if (!valid()) return {};
		RNS::Bytes ext;
		ext.append((uint8_t)0xC1);
		ext.append((uint8_t)0x00);
		ext.append(_stamp);
		ext.append((uint8_t)0x00);  // link cost, fraction
		ext.append((uint8_t)0x00);  // link cost, integer part
		return ext;
	}

	const char* state_text() const {
		switch (_state) {
			case State::VALID: return "valid";
			case State::INVALID: return "invalid";
			default: return "none";
		}
	}

	// Handles "stampinfo" and "stamp <hex>". Returns true if the stored stamp
	// changed (the caller then re-announces).
	bool handle_command(const std::string& cmd, const std::string& arg) {
		if (cmd == "stampinfo") {
			Serial.printf("!ok %s %s", _material.toHex().c_str(), state_text());
			if (_state != State::NONE) Serial.printf(" %d", _bits);
			Serial.print("\n");
			return false;
		}
		// cmd == "stamp"
		if (arg.size() != STAMP_SIZE * 2 || arg.find_first_not_of("0123456789abcdefABCDEF") != std::string::npos) {
			Serial.println("!err stamp must be 28 hex characters");
			return false;
		}
		RNS::Bytes stamp;
		stamp.assignHex(arg.c_str());
		int bits = leading_zero_bits(RNS::Identity::full_hash(_material + stamp));
		if (bits < MIN_BITS) {
			Serial.printf("!err stamp has %d bits, at least %d needed (wrong node?)\n", bits, MIN_BITS);
			return false;
		}
		fs::File f = LittleFS.open(PATH, "w");
		if (!f || f.write(stamp.data(), stamp.size()) != stamp.size()) {
			if (f) f.close();
			Serial.println("!err write failed");
			return false;
		}
		f.close();
		set(stamp);
		Serial.printf("!ok %d\n", _bits);
		return true;
	}

private:
	void set(const RNS::Bytes& stamp) {
		_stamp = stamp;
		if (stamp.size() != STAMP_SIZE) {
			_bits = 0;
			_state = State::INVALID;
			return;
		}
		_bits = leading_zero_bits(RNS::Identity::full_hash(_material + stamp));
		_state = _bits >= MIN_BITS ? State::VALID : State::INVALID;
	}

	static int leading_zero_bits(const RNS::Bytes& hash) {
		int bits = 0;
		for (size_t i = 0; i < hash.size(); ++i) {
			uint8_t b = hash.data()[i];
			if (b == 0) {
				bits += 8;
				continue;
			}
			while (!(b & 0x80)) {
				++bits;
				b <<= 1;
			}
			break;
		}
		return bits;
	}

	RNS::Bytes _material;
	RNS::Bytes _stamp;
	int _bits = 0;
	State _state = State::NONE;
};

} // namespace madpico
