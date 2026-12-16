import { world, system } from "@minecraft/server";

const SCP239_ID = "enddev:scp239";

// When the SCP-239 is hurt: Resistance 4, Regeneration 1, teleport away,
// and strike the attacker with lightning.
world.afterEvents.entityHurt.subscribe((event) => {
  const hurtEntity = event.hurtEntity;
  if (!hurtEntity || hurtEntity.typeId !== SCP239_ID) return;

  system.run(() => {
    try {
      hurtEntity.addEffect("resistance", 200, { amplifier: 3, showParticles: true });
      hurtEntity.addEffect("regeneration", 200, { amplifier: 0, showParticles: true });

      // Teleport the SCP-239 to a nearby random spot.
      const dimension = hurtEntity.dimension;
      const base = hurtEntity.location;
      for (let attempt = 0; attempt < 8; attempt++) {
        const dx = Math.floor(Math.random() * 17) - 8;
        const dz = Math.floor(Math.random() * 17) - 8;
        const x = Math.floor(base.x + dx);
        const z = Math.floor(base.z + dz);
        let y = dimension.heightRange.min;
        let found = false;
        for (let yy = Math.floor(base.y) + 8; yy >= dimension.heightRange.min; yy--) {
          const block = dimension.getBlock({ x, y: yy, z });
          if (block && !block.isAir && !block.isLiquid) {
            y = yy + 1;
            found = true;
            break;
          }
        }
        if (found) {
          hurtEntity.teleport({ x: x + 0.5, y, z: z + 0.5 }, { dimension });
          break;
        }
      }

      // Strike the attacker with lightning.
      const attacker = event.damageSource?.damagingEntity;
      if (attacker && attacker.typeId !== SCP239_ID) {
        dimension.spawnEntity("minecraft:lightning_bolt", attacker.location);
      }
    } catch (error) {
      console.warn(`SCP-239 reaction failed: ${error}`);
    }
  });
});

// Taming with an enchanted book: the tameable component tames the mob;
// here we give feedback and stop the book being consumed oddly.
world.beforeEvents.playerInteractWithEntity.subscribe((event) => {
  const target = event.targetEntity;
  const player = event.player;
  if (!target || target.typeId !== SCP239_ID) return;
  const item = event.itemStack;
  if (item && item.typeId === "minecraft:enchanted_book") {
    system.run(() => {
      try {
        if (target.getComponent("minecraft:is_tamed")) {
          player.onScreenDisplay.setActionBar("SCP-239 is already loyal to you.");
        }
      } catch (error) {
        console.warn(`SCP-239 tame feedback failed: ${error}`);
      }
    });
  }
});
