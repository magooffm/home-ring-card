#include "knob_encoder.h"
#include "esphome/core/log.h"

namespace esphome {
namespace knob_encoder {

static const char *const TAG = "knob_encoder";

// Both pins idle high; a click holds one low for 9-220 ms (measured). On every click the other pin
// flickers for a few microseconds, and the clicked pin chatters as the contact closes. Sampling every
// millisecond and counting a click only once a pin has been low for min_low_ms in a row ignores all of
// that: a flicker is almost never sampled, and never twice in a row. The pin must be high again for 2 ms
// before its next click counts.
static constexpr uint8_t REARM_HIGH_MS = 2;

void KnobEncoder::setup() {
  this->pin_a_->setup();
  this->pin_b_->setup();
  esp_timer_create_args_t args{};
  args.callback = &KnobEncoder::sample_cb_;
  args.arg = this;
  args.dispatch_method = ESP_TIMER_TASK;
  args.name = "knob";
  if (esp_timer_create(&args, &this->timer_) != ESP_OK || esp_timer_start_periodic(this->timer_, 1000) != ESP_OK) {
    ESP_LOGE(TAG, "Could not start the 1 ms sampler");
    this->mark_failed();
  }
}

void KnobEncoder::on_shutdown() {
  if (this->timer_ != nullptr)
    esp_timer_stop(this->timer_);
}

void KnobEncoder::sample_() {
  uint32_t now = millis();
  this->channel_(this->a_, this->pin_a_->digital_read(), 'A', 1, now);
  this->channel_(this->b_, this->pin_b_->digital_read(), 'B', -1, now);
}

void KnobEncoder::channel_(KnobChannel &ch, bool high, char pin, int8_t dir, uint32_t now) {
  if (high) {
    if (ch.low_ms > 0 && ch.low_ms < this->min_low_ms_ && ch.armed)
      this->note_(pin, 1, ch.low_ms, now);
    ch.low_ms = 0;
    if (ch.high_ms < 255)
      ch.high_ms++;
    if (!ch.armed && ch.high_ms >= REARM_HIGH_MS)
      ch.armed = true;
    return;
  }
  ch.high_ms = 0;
  if (ch.low_ms < 255)
    ch.low_ms++;
  if (!ch.armed || ch.low_ms < this->min_low_ms_)
    return;
  ch.armed = false;
  if (this->last_dir_ == -dir && now - this->last_step_ms_ < this->reversal_lockout_ms_) {
    this->note_(pin, 2, ch.low_ms, now);
    return;
  }
  this->steps_.fetch_add(dir, std::memory_order_relaxed);
  this->last_dir_ = dir;
  this->last_step_ms_ = now;
  this->note_(pin, 0, ch.low_ms, now);
}

void KnobEncoder::note_(char pin, uint8_t result, uint8_t low_ms, uint32_t now) {
  if (!this->log_pulses_)
    return;
  uint32_t h = this->head_.load(std::memory_order_relaxed);
  this->ring_[h % RING] = {pin, result, low_ms, now};
  this->head_.store(h + 1, std::memory_order_release);
}

void KnobEncoder::loop() {
  if (this->log_pulses_) {
    uint32_t head = this->head_.load(std::memory_order_acquire);
    if (head - this->logged_ > RING)
      this->logged_ = head - RING;
    static const char *const RESULT[] = {"step", "flicker, ignored", "reversal too soon, ignored"};
    for (; this->logged_ != head; this->logged_++) {
      const KnobEvent &e = this->ring_[this->logged_ % RING];
      ESP_LOGD(TAG, "%c low %u ms at %" PRIu32 " ms: %s", e.pin, e.low_ms, e.at_ms, RESULT[e.result]);
    }
  }
  int32_t steps = this->steps_.exchange(0, std::memory_order_relaxed);
  if (steps != 0)
    this->on_turn_callback_.call(steps);
}

void KnobEncoder::dump_config() {
  ESP_LOGCONFIG(TAG, "Knob encoder (sampled every 1 ms):");
  LOG_PIN("  Pin A (clockwise): ", this->pin_a_);
  LOG_PIN("  Pin B (anticlockwise): ", this->pin_b_);
  ESP_LOGCONFIG(TAG, "  A click: low for %" PRIu32 " ms; reversal lockout %" PRIu32 " ms", this->min_low_ms_,
                this->reversal_lockout_ms_);
}

}  // namespace knob_encoder
}  // namespace esphome
