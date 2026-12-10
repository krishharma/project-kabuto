import * as THREE from 'three'

/** World height of the helmet rim. The helmet floats above the floor so the planned shikoro can hang. */
export const BASE_Y = 0.14

/** Keeps y <= constant. Animated upward to "apply" the red wrap and prints over bare steel. */
export const wrapPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), BASE_Y + 0.4)

/** Keeps y >= -constant. Animated downward to unfurl planned (unbuilt) elements. */
export const conceptPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 10)

/** Keeps x <= constant. Brought to 0 to show a cross-section. */
export const sectionPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 10)

export const clipShell = [sectionPlane]
export const clipWrap = [wrapPlane, sectionPlane]
export const clipConcept = [conceptPlane, sectionPlane]
