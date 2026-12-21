// Keeps the last room list from Home Assistant in flash (NVS), so the knob has it right after waking,
// before Home Assistant is connected again.
#pragma once

#include <string>
#include <nvs.h>

namespace rooms_store {

// the name from before the knob was called Orbit Remote: kept, so a renamed knob keeps its rooms and scenes
static const char *const NS = "homering";
static const char *const KEY = "rooms";

inline bool load(std::string &out) {
  nvs_handle_t h;
  if (nvs_open(NS, NVS_READONLY, &h) != ESP_OK)
    return false;
  size_t len = 0;
  bool ok = false;
  if (nvs_get_blob(h, KEY, nullptr, &len) == ESP_OK && len > 0) {
    out.resize(len);
    ok = nvs_get_blob(h, KEY, out.data(), &len) == ESP_OK;
  }
  nvs_close(h);
  return ok;
}

inline bool save(const std::string &text) {
  nvs_handle_t h;
  if (nvs_open(NS, NVS_READWRITE, &h) != ESP_OK)
    return false;
  bool ok = nvs_set_blob(h, KEY, text.data(), text.size()) == ESP_OK && nvs_commit(h) == ESP_OK;
  nvs_close(h);
  return ok;
}

}  // namespace rooms_store
