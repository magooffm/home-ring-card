#pragma once

#include <cmath>
#include <map>
#include <set>
#include <string>
#include <vector>
#include <lvgl.h>
#include "esphome/components/api/custom_api_device.h"
#include "esphome/components/number/number.h"
#include "esphome/components/sensor/sensor.h"
#include "esphome/components/time/real_time_clock.h"
#include "esphome/core/automation.h"
#include "esphome/core/component.h"
#include "esphome/core/helpers.h"
#include "esphome/core/string_ref.h"

namespace esphome {
namespace home_ring {

enum Kind : uint8_t { LIGHT, BLIND, SPEAKER, HEAT, ALL_LIGHTS };
enum Screen : uint8_t { HOME, ROOM, ADJUST };
// what the knob sets on the adjust screen; a light can have several, swiped between
enum Page : uint8_t { P_BRI, P_CT, P_HUE, P_POS, P_VOL, P_TEMP, P_SCENE, P_TILT };
// what a button in the gap at the bottom does
enum Action : uint8_t { A_POWER, A_MEMBERS, A_UP, A_STOP, A_DOWN, A_PREV, A_PLAY, A_NEXT, A_RESTORE, A_SAVE };

// One thing from the room list, with its state as Home Assistant last reported it.
struct Item {
  std::string entity, name;
  Kind kind{LIGHT};
  int room{0};
  std::vector<int> members;  // a light group's lights (indexes into items_)
  bool known{false};         // a state has come in
  bool available{true};
  bool on{false};            // light on, blind open, speaker playing, heating not off
  bool dimmable{true};
  bool has_ct{false}, has_colour{false};
  int bri{0};                // light brightness 0-100
  int ct{2700}, ct_min{2000}, ct_max{6500};  // colour temperature, kelvin
  int hue{30}, sat{100};
  bool hs_mode{false}, mode_known{false};  // showing a colour (not white), as color_mode says
  int pos{0};                // blind position 0-100 (100 open)
  bool has_pos{false};
  bool has_tilt{false};       // a raffstore: slats that tilt
  int tilt{0};               // slat tilt 0-100 (100 open)
  int vol{0};                // speaker volume 0-100
  std::string title;         // what the speaker plays
  float cur{NAN};            // heating: room temperature
  float target{NAN};         // heating: set temperature
  float tmin{5}, tmax{30};
  int valve{-1};             // heating: valve opening 0-100 (KNX command_value), -1 unknown
  uint32_t hold_until{0};    // ignore reports until then: the knob owns the value while it is used
};

// A light's or blind's state kept in a scene slot
struct SceneLight {
  std::string entity;
  bool on{false};  // a light on, a blind open
  int bri{0};      // a light's brightness; a blind's position
  int mode{0};     // 0 brightness only, 1 warm / cool, 2 colour, 3 a blind
  int ct{2700};    // a blind: its slats' tilt, -1 none
  int hue{0};      // a blind: 1 if it goes to a position, 0 if only open / closed
  int sat{0};
};
// One of a light's (or group's) scene slots, kept in flash
struct Scene {
  bool set{false};
  uint32_t saved{0};  // when, seconds since 1970; 0 unknown
  std::vector<SceneLight> lights;
};

struct Room {
  std::string name;
  int floor{0};
  std::vector<int> items;  // indexes into items_
  int heat{-1};            // the first heating in the room, for its temperature
};

struct Floor {
  std::string name;
  uint32_t hue;
};

class HomeRing : public Component, public api::CustomAPIDevice {
 public:
  void set_font_small(const lv_font_t *f) { this->f_small_ = f; }
  void set_font_text(const lv_font_t *f) { this->f_text_ = f; }
  void set_font_name(const lv_font_t *f) { this->f_name_ = f; }
  void set_font_title(const lv_font_t *f) { this->f_title_ = f; }
  void set_font_value(const lv_font_t *f) { this->f_value_ = f; }
  void set_font_icons(const lv_font_t *f) { this->f_icons_ = f; }
  void set_font_clock(const lv_font_t *f) { this->f_clock_ = f; }
  void set_clock(time::RealTimeClock *c) { this->clock_ = c; }
  void set_battery(sensor::Sensor *s) { this->battery_ = s; }
  void set_step_number(number::Number *n) { this->step_number_ = n; }
  void set_send_delay_number(number::Number *n) { this->send_delay_number_ = n; }
  void set_scene_backup(const std::string &entity) { this->scene_backup_ = entity; }
  template<typename F> void add_on_feedback_callback(F &&cb) { this->feedback_.add(std::forward<F>(cb)); }

  /// The room list: "v1|" then JSON (see the Home Assistant script). Returns false if it can't be read.
  bool set_rooms(const std::string &text);
  /// Knob steps since the last call, + clockwise.
  void turn(int steps);
  /// "3 floors, 9 rooms, 31 things"
  const std::string &summary() const { return this->summary_; }

  void setup() override;
  void loop() override;
  void dump_config() override;
  float get_setup_priority() const override { return setup_priority::LATE; }

 protected:
  // ----- model -----
  int slot_count_() const;
  int slot_item_(int slot) const;  // an index into items_, or -1 for the room's "All lights"
  Kind slot_kind_(int slot) const;
  int lights_on_(int room) const;
  int lights_in_(int room) const;
  int members_on_(int group) const;
  int total_lights_on_() const;
  bool room_has_(int room, Kind kind) const;  // a speaker playing, heating on
  bool slot_active_(int slot) const;
  std::string slot_name_(int slot) const;
  std::string slot_sub_(int slot) const;
  std::string room_sub_(int room) const;
  void on_state_(int item, uint8_t field, StringRef value);
  bool subscribe_(int item);  // true if it added any
  void on_sub_(uint16_t sid, uint8_t field, StringRef value);

  // ----- adjusting -----
  std::vector<Page> pages_() const;  // the pages of the open thing
  int first_page_() const;           // where a thing opens: brightness or position, also with scenes before it
  std::vector<int> scene_lights_(int item) const;
  void load_scenes_(int item);
  void save_scene_(int item, int slot);
  void restore_scene_(int item, int slot);
  void render_scene_(std::string &sub);
  void backup_scene_(const std::string &key, const std::string &text);  // a copy to Home Assistant
  void on_scene_backup_(StringRef value);                               // Home Assistant's copy came in
  Page page_kind_() const;
  float current_value_() const;      // the open page's value as Home Assistant reports it
  float vmin_() const;
  float vmax_() const;
  void set_value_(float v);
  void hold_(uint32_t ms);
  void send_();
  void call_(const std::string &action, const std::string &entity, const char *key = nullptr,
             const std::string &value = "", bool is_template = false);
  std::string room_light_ids_(int room) const;
  void button_(Action action);
  void swipe_(int dir);

  // ----- navigation -----
  void open_slot_(int slot);
  void back_();
  void feedback_kind_(int kind) { this->feedback_.call(kind); }

  // ----- drawing -----
  void build_();
  void render_();
  void render_browse_();
  void render_adjust_();
  void span_(int i, int n, float sel_w, float &a0, float &a1) const;
  float anim_offset_() const;  // degrees the ring is still drawn turned back, while a turn glides
  void glide_();
  static void on_browse_click_(lv_event_t *e);
  static void on_back_click_(lv_event_t *e);
  static void on_gesture_(lv_event_t *e);
  static void on_button_click_(lv_event_t *e);
  static void on_refr_(lv_event_t *e);
  uint32_t refr_start_{0}, refr_sum_{0}, refr_max_{0}, refr_n_{0}, refr_log_{0}, flush_start_{0}, flush_sum_{0};

  const lv_font_t *f_small_{nullptr}, *f_text_{nullptr}, *f_name_{nullptr}, *f_title_{nullptr}, *f_value_{nullptr},
      *f_icons_{nullptr}, *f_clock_{nullptr};
  time::RealTimeClock *clock_{nullptr};
  sensor::Sensor *battery_{nullptr};  // percent
  std::string outside_entity_;
  const char *outside_cstr_{nullptr};
  float outside_{NAN};
  int last_minute_{-1};
  number::Number *step_number_{nullptr};
  number::Number *send_delay_number_{nullptr};
  CallbackManager<void(int)> feedback_;

  std::vector<Floor> floors_;
  std::vector<Room> rooms_;
  std::vector<Item> items_;
  int room_items_{0};  // items_ in rooms; the rest are group members
  std::map<std::string, std::vector<int>> by_entity_;  // a light can be in a room and in a group
  std::set<std::string> subscribed_;  // "entity#field"
  std::vector<const char *> sub_entities_;  // a subscription's entity, by its number
  size_t sub_count_{0};
  std::string summary_{"No rooms yet"};
  std::string last_text_;

  Screen screen_{HOME};
  int sel_{0};          // the selected slice on HOME and ROOM
  int room_{0};         // the open room
  int group_{-1};       // the open light group (an item), when its lights are shown, or -1
  int group_slot_{0};   // the group's slot in its room, to go back to
  int slot_{0};         // the open thing (a slot in the room or group) on ADJUST
  int page_{0};         // which of its pages
  float adj_{0};        // the value being set on ADJUST
  bool pending_{false};
  // what the waiting value is for, kept apart so moving on before it is sent does not change its target
  int pend_room_{0}, pend_item_{0};
  Kind pend_kind_{LIGHT};
  Page pend_page_{P_BRI};
  float pend_val_{0};
  uint32_t last_turn_{0};
  float turn_speed_{0};
  uint32_t last_swipe_{0};
  static const int SCENES = 3;
  Scene scenes_[SCENES];
  std::string scene_backup_;
  std::string scenes_for_;  // whose scenes are in scenes_
  int scene_sel_{0};
  int confirm_slot_{-1};    // a filled slot waiting for a second tap of Save
  uint32_t confirm_until_{0};
  static constexpr float GLIDE_TAU_MS = 85;  // the glide's time constant: one step settles in ~0.3 s
  float anim_off_{0};       // degrees the ring is still drawn turned back
  uint32_t anim_last_{0};

  bool built_{false};
  bool dirty_{true};
  uint32_t last_render_{0};

  // ----- LVGL objects -----
  static const int MAX_SLICES = 48;
  static const int SEGMENTS = 27;
  lv_obj_t *scr_{nullptr};
  lv_obj_t *browse_{nullptr}, *adjust_{nullptr};
  lv_obj_t *outline_{nullptr};
  lv_obj_t *slice_[MAX_SLICES]{}, *band_[MAX_SLICES]{}, *icon_[MAX_SLICES]{}, *name_[MAX_SLICES]{};
  lv_obj_t *dot_[MAX_SLICES][3]{};
  lv_obj_t *level_[MAX_SLICES]{};  // a thing's brightness, position, volume or valve, along the rim  // a room's lights on, speaker playing, heating on
  static const int NAME_W = 70;
  lv_obj_t *pointer_{nullptr}, *sel_name_{nullptr}, *sel_sub_{nullptr}, *sel_slice_{nullptr};
  lv_obj_t *hub_{nullptr}, *hub_name_{nullptr}, *hub_temp_{nullptr}, *hub_sub_{nullptr}, *hub_dot_{nullptr},
      *hub_foot_{nullptr}, *hub_batt_{nullptr};
  lv_obj_t *seg_[SEGMENTS]{};
  lv_obj_t *track_{nullptr}, *now_bg_{nullptr}, *now_{nullptr}, *page_label_{nullptr};
  lv_obj_t *dots_{nullptr}, *dot_page_[4]{};
  static const int MAX_PREV = 12;
  lv_obj_t *vrow_{nullptr}, *prev_box_{nullptr}, *prev_[MAX_PREV]{}, *adj_date_{nullptr}, *slot_num_[3]{};
  lv_obj_t *centre_{nullptr}, *back_line_{nullptr}, *adj_name_{nullptr}, *adj_value_{nullptr}, *adj_unit_{nullptr},
      *adj_sub_{nullptr};
  lv_obj_t *btn_[3]{}, *btn_icon_[3]{};
  Action btn_action_[3]{};
  lv_obj_t *pill_{nullptr}, *pill_bar_{nullptr}, *pill_text_{nullptr};
  float sel_w_{64};  // the selected slice's width as last drawn, for finding which slice a tap hit
};

}  // namespace home_ring
}  // namespace esphome
