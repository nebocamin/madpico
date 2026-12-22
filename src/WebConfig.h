// SPDX-License-Identifier: Apache-2.0
#pragma once

#include "Crc32.h"

#include <cstddef>
#include <cstdint>

namespace madpico {

struct WebConfig {
	uint8_t magic[8];
	uint32_t version;
	uint32_t crc32;
	char ssid[32];
	char password[64];
	char tcp_host[64];
	uint16_t tcp_port;
	char node_name[32];
	uint8_t reserved[46];
};

static_assert(sizeof(WebConfig) == 256, "web config must fit one flash page");
static_assert(offsetof(WebConfig, ssid) == 16, "web config layout changed");
static_assert(offsetof(WebConfig, reserved) == 210, "web config layout changed");

extern const WebConfig web_config;

inline bool web_config_valid() {
	const volatile uint8_t* m = web_config.magic;
	if (m[0] != 'M' || m[1] != 'A' || m[2] != 'D' || m[3] != 'P' ||
	    m[4] != 'C' || m[5] != 'F' || m[6] != 'G' || m[7] != '1') return false;
	if (web_config.version != 1) return false;
	if (web_config.ssid[0] == '\0') return false;
	const uint8_t* payload = reinterpret_cast<const uint8_t*>(&web_config) + offsetof(WebConfig, ssid);
	return crc32_update(0, payload, sizeof(WebConfig) - offsetof(WebConfig, ssid)) == web_config.crc32;
}

inline const WebConfig* active_web_config() {
	return web_config_valid() ? &web_config : nullptr;
}

}
