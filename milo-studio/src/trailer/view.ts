import type {PerspectiveCamera} from 'three';
/** How the trailer films an episode's scene: the frame's shape, and a last word on the camera. */
export type View = {w: number; h: number; lens?: (cam: PerspectiveCamera) => void};
/** Crop in the lens itself, so it stays sharp. zoom 1 = the episode's own height; x and y move the frame, in frame sizes (y down). */
export const framing = (w: number, h: number, zoom = 1, x = 0, y = 0) => (cam: PerspectiveCamera) => cam.setViewOffset(w * zoom, h * zoom, w * ((zoom - 1) / 2 + x), h * ((zoom - 1) / 2 + y), w, h);
