import { contextBridge as e, ipcRenderer as t } from "electron";
//#region electron/preload.ts
e.exposeInMainWorld("electron", { ipcRenderer: {
	on(...e) {
		let [n, r] = e;
		return t.on(n, (e, ...t) => r(e, ...t));
	},
	off(...e) {
		let [n, ...r] = e;
		return t.off(n, ...r);
	},
	send(...e) {
		let [n, ...r] = e;
		return t.send(n, ...r);
	},
	invoke(...e) {
		let [n, ...r] = e;
		return t.invoke(n, ...r);
	}
} });
//#endregion
