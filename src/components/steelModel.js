import {
    CylinderGeometry, DirectionalLight, Group, HemisphereLight, Mesh,
    MeshPhongMaterial, OrthographicCamera, Scene, WebGLRenderer,
} from "three";

function ribbedSurface() {
    const profile = [1, 1, 1, 1.012, 1.095, 1.11, 1.095, 1.012, 1, 1, 1, 1];
    const segments = 19 * profile.length;
    const surface = new CylinderGeometry(0.36, 0.36, 6.5, 64, segments, true);
    const points = surface.attributes.position;
    for (let index = 0; index < points.count; index++) {
        const ring = Math.floor(index / 65);
        const depth = points.getZ(index);
        const width = points.getX(index);
        const rib = profile[ring % profile.length];
        const radius = Math.max(rib, Math.abs(width) < 0.026 ? 1.075 : 1);
        const shift = Math.min(1, ring / 12, (segments - ring) / 12) * width * 0.73;
        points.setXYZ(index, width * radius, points.getY(index) + shift, depth * radius);
    }
    surface.computeVertexNormals();
    return surface;
}

export function createBars(canvas, context) {
    const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new Scene();
    const camera = new OrthographicCamera(-3.85, 3.85, 1.32, -1.32, 0.1, 30);
    camera.position.z = 10;
    const bundle = new Group();
    const surface = ribbedSurface();
    const cap = new CylinderGeometry(0.359, 0.359, 6.502, 64);
    const steel = new MeshPhongMaterial({ color: 0x48525d, specular: 0x989da2, shininess: 18 });
    const cut = new MeshPhongMaterial({ color: 0x717881, shininess: 8 });
    const rods = [[-0.1, -0.31, 0.39], [0.06, -0.31, -0.39], [0.22, 0.36, 0]];
    for (const [left, up, depth] of rods) {
        const rod = new Group();
        rod.add(new Mesh(cap, cut), new Mesh(surface, steel));
        rod.rotation.set(0.54, 0, -Math.PI / 2);
        rod.position.set(left, up, depth);
        bundle.add(rod);
    }

    const key = new DirectionalLight(0xf7fbff, 4.6);
    key.position.set(1, 4, 3);
    const edge = new DirectionalLight(0xff9940, 3.4);
    edge.position.set(-3, 1, -3);
    scene.add(bundle, key, edge, new HemisphereLight(0xf0f2ff, 0x363d44, 1.05));

    return {
        render(progress) {
            if (canvas.width !== Math.floor(canvas.clientWidth * renderer.getPixelRatio())) {
                renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
            }
            bundle.rotation.set(0.24, -0.41 - progress * 0.25, 0.016);
            renderer.render(scene, camera);
        },
        dispose() {
            surface.dispose();
            cap.dispose();
            steel.dispose();
            cut.dispose();
            renderer.dispose();
        },
    };
}
