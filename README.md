# Fantasy Realm — Combat Audit Patch

This build is a targeted audit/fix of the existing project. It keeps the other game pages and focuses on combat dispatch, per-weapon behavior, Companion passives, status effects, and visible resource balances.

## Fixes made in this audit
- Audited the data/dispatcher coverage: 45 unique Card/Pet entries and 20 unique weapon entries are present; every Card/Pet name now appears in the skill dispatcher, including Cú Đêm's Active scan.
- Corrected Aeloria being routed into the healing-only branch; its Active now has its own area hit, slow/vulnerability/stun and link visuals, plus passive healing/beam behavior.
- Removed duplicate generic projectiles from several Cards whose Active already performs its own area attack. Fixed several percentage multipliers that were over-damaging or incorrectly damaging targets.
- Added the delayed Overtime ring, Rootbind target-based healing, Astral Nova delayed collapse, Orrin pull, Vexor moving target ring, Spark Drone line laser, Draks blue-fire field, and additional passive triggers.
- Added functioning enemy vulnerability amplification, poison/bleed/electric damage-over-time handling, slow magnitudes, healing-over-time, shield/buff status display, and several Companion passive effects.
- Added projectile flags for critical hits, piercing and Frost Bow freeze; made bow, pistol, rifle, cannon and magic projectile rendering distinct.
- Made weapon ranges and selected passives follow their individual weapon definitions; Arc-Bolt's fourth shot counter is per weapon, not a global counter.
- Kept the resource bar tied to the existing save/update path so balances refresh after spending resources.

## Run
Extract the ZIP and open `index.html` in a modern browser. Progress is stored in browser localStorage.

## Testing / limitations
- `node --check game.js` passed.
- ZIP integrity check passed after packaging.
- Static audit found 45/45 Card/Pet names in the Active/passive skill dispatcher and 20/20 weapon definitions.
- A headless Chromium smoke test timed out in this environment, so interactive browser gameplay could not be verified here. Static coverage is not proof that every skill matches every original value or is bug-free. This remains a focused patch; some detailed mechanics/passives from the full design still need more implementation and real gameplay testing.


## Cài đặt
Tại màn hình Menu, nhấn nút ⚙️ ở góc khung chính rồi chọn **Reset All** để xóa save và bắt đầu lại từ đầu.
