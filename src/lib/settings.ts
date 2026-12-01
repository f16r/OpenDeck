export type Settings = {
	version: string;
	language: string;
	brightness: number;
	sleep_timeout_minutes: number;
	sleep_when_computer_locked: boolean;
	/** The image rotation of devices without their own in `device_rotations`. */
	rotation: number;
	/** Image rotations by device ID. */
	device_rotations: { [device: string]: number };
	press_effect: "shrink" | "dim" | "none";
	background: boolean;
	autolaunch: boolean;
	updatecheck: boolean;
	statistics: boolean;
	separatewine: boolean;
	developer: boolean;
	disableelgato: boolean;
};

import { invoke } from "@tauri-apps/api/core";
import { type Writable, writable } from "svelte/store";
import { locale } from "./i18n.ts";

export const settings: Writable<Settings | null> = writable(null);
(async () => settings.set(await invoke("get_settings")))();

/** The image rotation of a device in degrees: 0, 90, 180 or 270. */
export function getRotation(settings: Settings | null, device: string | undefined): number {
	if (!settings || !device) return 0;
	const rotation = settings.device_rotations[device] ?? settings.rotation;
	return ((rotation % 360) + 360) % 360;
}

export const localisations: Writable<{ [plugin: string]: any } | null> = writable(null);
settings.subscribe(async (value) => {
	if (value) {
		await invoke("set_settings", { settings: value });
		locale.set(value.language);
		localisations.set(await invoke("get_localisations", { locale: value.language }));
	}
});
