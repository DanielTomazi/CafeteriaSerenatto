import { SphereGeometry } from 'three';

/** Esfera deformada em grão de café: barriga cheia, face plana e um sulco sinuoso. */
export function createBeanGeometry(): SphereGeometry {
  const geometry = new SphereGeometry(1, 56, 40);
  const position = geometry.attributes['position'];

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const z = position.getZ(i);
    let y = position.getY(i);

    if (y > 0) {
      const distance = Math.abs(x - 0.09 * Math.sin(z * 3.2));
      const groove = Math.exp(-((distance / 0.1) ** 2)) * 0.34 * Math.sqrt(1 - z * z * 0.8);
      y = y * 0.62 - groove * y;
    }
    position.setXYZ(i, x * 0.72, y * 0.62, z);
  }

  geometry.computeVertexNormals();
  return geometry;
}
