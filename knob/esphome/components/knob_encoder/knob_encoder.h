#pragma once

#include <atomic>
#include <esp_timer.h>
#include "esphome/core/automation.h"
#include "esphome/core/component.h"
#include "esphome/core/hal.h"
#include "esphome/core/helpers.h"

namespace esphome {
namespace knob_encoder {

// One pin of the knob, sampled every millisecond.
struct KnobChannel {
  uint8_t low_ms{0};   // how long the pin has been low without a break
  uint8_t high_ms{0};  // how long it has been high
  bool armed{true};    // false after a click is counted, until the pin has been high again
};

// Something the sampler saw, kept for logging.
struct KnobEvent {
  char pin;        // 'A' (clockwise) or 'B' (anticlockwise)
  uint8_t result;  // 0 counted, 1 a flicker too short to count, 2 a reversal too soon after a step the other way
  uint8_t low_ms;
  uint32_t at_ms;
};

class KnobEncoder : public Component {
 public:
  void set_pin_a(InternalGPIOPin *pin) { this->pin_a_ = pin; }
  void set_pin_b(InternalGPIOPin *pin) { this->pin_b_ = pin; }
  void set_min_low_ms(uint32_t ms) { this->min_low_ms_ = ms; }
  void set_reversal_lockout_ms(uint32_t ms) { this->reversal_lockout_ms_ = ms; }
  void set_log_pulses(bool on) { this->log_pulses_ = on; }
  template<typename F> void add_on_turn_callback(F &&callback) { this->on_turn_callback_.add(std::forward<F>(callback)); }

  void setup() override;
  void loop() override;
  void dump_config() override;
  void on_shutdown() override;
  float get_setup_priority() const override { return setup_priority::DATA; }

 protected:
  static void sample_cb_(void *arg) { static_cast<KnobEncoder *>(arg)->sample_(); }
  void sample_();
  void channel_(KnobChannel &ch, bool high, char pin, int8_t dir, uint32_t now);
  void note_(char pin, uint8_t result, uint8_t low_ms, uint32_t now);

  InternalGPIOPin *pin_a_{nullptr};
  InternalGPIOPin *pin_b_{nullptr};
  uint32_t min_low_ms_{3};
  uint32_t reversal_lockout_ms_{40};
  bool log_pulses_{false};
  esp_timer_handle_t timer_{nullptr};

  // written by the sampler (esp_timer task), read by loop()
  KnobChannel a_, b_;
  std::atomic<int32_t> steps_{0};  // net steps since loop() last read them (+ clockwise)
  uint32_t last_step_ms_{0};
  int8_t last_dir_{0};
  static constexpr uint32_t RING = 32;
  KnobEvent ring_[RING];
  std::atomic<uint32_t> head_{0};
  uint32_t logged_{0};

  CallbackManager<void(int32_t)> on_turn_callback_;
};

}  // namespace knob_encoder
}  // namespace esphome
