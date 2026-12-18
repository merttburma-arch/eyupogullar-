import {
    BoxGeometry, Color, CylinderGeometry, DirectionalLight, HemisphereLight, InstancedMesh, Matrix4,
    MeshStandardMaterial, OrthographicCamera, PCFShadowMap, Quaternion, Scene,
    Vector3, WebGLRenderer,
} from "three";

const concrete = 0xd2d0c9;
const edge = 0x9a9b98;
const graphite = 0x232b32;
const steel = 0x515c64;
const orange = 0xff6a05;
const amber = 0xffae32;
const height = 2.2;
const levels = 5;

function createBatch(geometry, material) {
    const parts = [];
    function block(color, left, up, depth, width, tall, length, rotation = new Quaternion()) {
        const matrix = new Matrix4().compose(
            new Vector3(left, up, depth), rotation, new Vector3(width, tall, length)
        );
        parts.push({ color, matrix });
    }

    function beam(color, start, end, thickness) {
        const direction = new Vector3(...end).sub(new Vector3(...start));
        const center = new Vector3(...start).addScaledVector(direction, 0.5);
        const length = direction.length();
        const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize());
        block(color, center.x, center.y, center.z, thickness, length, thickness, rotation);
    }

    function build() {
        const mesh = new InstancedMesh(geometry, material, parts.length);
        parts.forEach(({ color, matrix }, index) => {
            mesh.setMatrixAt(index, matrix);
            mesh.setColorAt(index, new Color(color));
        });
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        return mesh;
    }
    return { block, beam, build };
}

function foundation({ block }) {
    block(graphite, 0, -0.72, 0, 21.2, 0.56, 14.2);
    block(orange, 0, -0.43, 0, 21.16, 0.08, 14.16);
    block(steel, 0, -0.23, 0, 21.2, 0.32, 14.2);
    block(edge, 0, -0.04, -1.55, 21.2, 0.1, 11.1);
    block(0x363e46, 0, -0.04, 5.55, 21.2, 0.06, 3.1);
    for (let index = -10; index <= 10; index++) {
        block(concrete, index, 0.035, 4, 0.963, 0.14, 0.22);
        block(concrete, index, 0, 6.8, 0.64, 0.03, 0.07);
    }
    for (const side of [-1, 1]) {
        for (let index = 0; index < 4; index++) {
            block(index % 2 ? concrete : orange, side * 9.2, 0.2, 1.1 + index * 0.66, 0.35, 0.42, 0.64);
        }
    }
    for (let index = 0; index < 7; index++) {
        block(steel, 7.6, 0.12, -5.8 + index * 0.19, 5, 0.2, 0.16);
    }
    block(graphite, -2.9, 0.4, 5.4, 6, 0.2, 1.38);
    block(orange, -5.25, 0.95, 5.4, 1.45, 1.15, 1.42);
    block(0x172d3b, -5.5, 1.18, 5.4, 1.08, 0.55, 1.46);
    block(orange, -5.25, 1.57, 5.4, 1.51, 0.1, 1.48);
    block(graphite, -6, 0.66, 5.4, 0.05, 0.36, 0.94);
    block(edge, -6.02, 0.38, 5.4, 0.09, 0.14, 1.4);
    for (const depth of [4.84, 5.96]) {
        block(concrete, -6, 0.68, depth, 0.06, 0.17, 0.2);
    }
    block(concrete, -2.1, 0.67, 5.4, 4.45, 0.22, 1.42);
    for (let index = 0; index < 6; index++) {
        block(steel, -2, 0.94, 4.92 + index * 0.19, 4.3, 0.3, 0.16);
    }
    for (const left of [-3.4, -0.72]) {
        block(orange, left, 0.996, 5.4, 0.09, 0.33, 1.27);
    }
}

function wheels({ block }) {
    for (const left of [-5.25, -1.5, -0.65]) {
        block(0x101315, left, 0.32, 5.4, 0.68, 0.68, 1.55);
        block(edge, left, 0.32, 5.4, 0.34, 0.34, 1.58);
    }
}

function floor({ block }, level) {
    const completed = level < 3;
    block(concrete, -1.6, 0.15, -1, 13.6, 0.32, 8.8);
    block(edge, -1.6, -0.02, -1, 13.3, 0.06, 8.5);
    block(0x515559, -1.6, 0.31, -1, 12.84, 0.025, 7.96);

    for (const left of [-7.85, -3.7, 0.5, 4.65]) {
        for (const depth of [-4.95, -1, 2.95]) {
            block(concrete, left, 1.25, depth, 0.36, 1.91, 0.36);
            if (level === levels - 1) {
                for (const offset of [-0.13, 0.13]) {
                    block(steel, left + offset, 2.65, depth, 0.046, 1.1, 0.046);
                }
            }
        }
        block(edge, left, 2.08, -1, 0.36, 0.23, 8.26);
    }
    block(edge, -2, 1.24, -2, 3.2, 1.93, 2.7);

    if (completed) {
        const glass = [0x264860, 0x426985, 0x334e66, 0x6e8899];
        for (let index = 0; index < 16; index++) {
            const left = -7.48 + index * 0.78;
            const pane = (index + level * 3) % 4;
            for (const depth of [-4.8, 2.33]) {
                const lit = (index + level * 4) % 11 === 9;
                block(lit ? 0xffbc67 : glass[pane], left, 1.23, depth, 0.76, 1.9, 0.14);
                block(graphite, left - 0.38, 1.23, depth, 0.065, 1.9, 0.23);
            }
        }
        for (const left of [-7.76, 4.56]) {
            for (let index = 0; index < 10; index++) {
                block(glass[index % 4], left, 1.25, -4.5 + index * 0.75, 0.18, 1.9, 0.7);
            }
        }
        for (let index = 0; index < 7; index++) {
            block(orange, -3.95 + index * 0.29, 1.1, 3.22, 0.13, 2.2, 0.68);
        }
        block(graphite, 4.95, 1.25, -2, 0.32, 1.9, 2.75);
        block(orange, 5.14, 1.25, -0.7, 0.13, 1.9, 0.21);
        if (level === 0) {
            block(orange, 1.5, 1.93, 3, 3.2, 0.14, 1.88);
            block(edge, 1.5, 0.15, 3.54, 3.1, 0.12, 0.46);
            block(edge, 1.5, 0.08, 3.76, 3.3, 0.08, 0.44);
        } else {
            block(0x314455, 1.46, 0.65, 3.26, 6.75, 0.66, 0.075);
            block(steel, 1.46, 1.02, 3.26, 6.76, 0.06, 0.1);
            for (let post = 0; post < 7; post++) {
                block(graphite, -1.88 + post * 1.11, 0.65, 3.26, 0.06, 0.72, 0.14);
            }
        }
    } else {
        for (const depth of [-5.32, 3.32]) {
            for (const up of [0.45, 0.77, 1.08]) {
                block(orange, -1.6, up, depth, 13.48, up === 0.45 ? 0.22 : 0.055, 0.065);
            }
            for (let index = 0; index <= 10; index++) {
                block(orange, -8.3 + index * 1.34, 0.72, depth, 0.065, 0.85, 0.065);
            }
        }
        for (const left of [-8.3, 5.1]) {
            for (const up of [0.45, 1.08]) {
                block(orange, left, up, -1, 0.06, up === 0.45 ? 0.22 : 0.06, 8.66);
            }
            for (let index = 0; index < 6; index++) {
                block(orange, left, 0.7, -4.7 + index * 1.5, 0.06, 0.8, 0.06);
            }
        }
    }
}

function rooftop({ block }) {
    block(concrete, -1.6, 0.14, -1, 13.6, 0.28, 8.8);
    block(edge, -2, 0.9, -2, 3.2, 1.24, 2.7);
    block(concrete, -2, 1.56, -2, 3.5, 0.15, 3);
    for (let index = 0; index < 15; index++) {
        block(steel, -7.4 + index * 0.74, 0.3, 1.34, 0.036, 0.035, 2.4);
    }
    for (let index = 0; index < 6; index++) {
        block(steel, -2.23, 0.34, 0.2 + index * 0.44, 10.42, 0.035, 0.036);
    }
    for (let index = 0; index < 5; index++) {
        block(orange, 2.52, 0.44 + index * 0.16, -2.8, 3.3, 0.14, 0.76);
    }
    for (const left of [-7.85, -3.7, 0.5, 4.65]) {
        for (const depth of [-4.95, 2.95]) {
            for (const offset of [-0.12, 0.12]) {
                block(steel, left + offset, 1.11, depth + 0.13, 0.055, 1.65, 0.055);
                block(steel, left + offset, 1.04, depth - 0.13, 0.055, 1.52, 0.055);
            }
        }
    }
}

function tower({ block, beam }) {
    block(steel, 7.6, 0.4, -1.5, 2.86, 0.8, 2.86);
    for (const side of [-1, 1]) {
        const left = 7.6 + side * 0.63;
        const depth = -1.5 + side * 0.63;
        for (const offset of [-0.63, 0.63]) {
            block(orange, left, 8, -1.5 + offset, 0.15, 16, 0.15);
        }
        for (let index = 0; index < 12; index++) {
            const up = index * 1.32;
            const offset = index % 2 ? 0.62 : -0.62;
            beam(orange, [7.6 + offset, up, depth], [7.6 - offset, up + 1.32, depth], 0.105);
            beam(orange, [left, up, -1.5 + offset], [left, up + 1.32, -1.5 - offset], 0.105);
            block(orange, 7.6, up, depth, 1.32, 0.09, 0.09);
            block(orange, left, up, -1.5, 0.09, 0.09, 1.32);
        }
    }
}

function crane({ block, beam }) {
    block(graphite, 7.6, 15.87, -1.5, 1.95, 0.45, 1.95);
    block(orange, 7.6, 16.15, -1.5, 3.28, 0.2, 2.54);
    block(0x234359, 6.72, 16.85, -0.63, 1.21, 1.25, 1.3);
    block(concrete, 6.72, 17.46, -0.63, 1.44, 0.12, 1.42);
    for (const depth of [-2.06, -0.94]) {
        block(orange, 0.4, 17.65, depth, 24, 0.14, 0.14);
        for (let index = 0; index < 20; index++) {
            const left = -11.6 + index * 1.2;
            beam(orange, [left, 17.65, depth], [left + 0.6, 18.52, -1.5], 0.09);
            beam(orange, [left + 0.6, 18.52, -1.5], [left + 1.2, 17.65, depth], 0.09);
        }
        for (const left of [6.9, 8.3]) {
            beam(orange, [left, 16.2, depth], [7.55, 20.45, -1.5], 0.16);
        }
    }
    block(orange, 0.4, 18.52, -1.5, 24, 0.12, 0.12);
    for (const left of [-10.92, -3, 11.7]) {
        beam(steel, [left, 18.52, -1.5], [7.55, 20.45, -1.5], 0.058);
    }
    for (let index = 0; index < 4; index++) {
        block(edge, 10.6 + index * 0.47, 17.02, -1.5, 0.44, 1.12, 1.61);
    }
    block(amber, -9.54, 17.53, -1.5, 0.94, 0.27, 1.48);
    for (const side of [-1, 1]) {
        block(steel, -9.54 + side * 0.22, 15.28, -1.5, 0.045, 4.5, 0.045);
        beam(steel, [-9.54, 13, -1.5], [-9.54, 11.6, -1.5 + side * 1.8], 0.06);
    }
    block(amber, -9.54, 12.99, -1.5, 0.58, 0.62, 0.58);
    block(orange, -9.54, 11.42, -1.5, 0.56, 0.36, 4.4);
}

export function createScene(canvas, context) {
    const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new Scene();
    const camera = new OrthographicCamera(-16, 16, 16, -16, 1, 150);
    const geometry = new BoxGeometry();
    const cylinder = new CylinderGeometry(0.5, 0.5, 1, 16).rotateX(Math.PI / 2);
    const material = new MeshStandardMaterial({ roughness: 0.72, metalness: 0.09 });
    function add(build, shape = geometry) {
        const batch = createBatch(shape, material);
        build(batch);
        const mesh = batch.build();
        scene.add(mesh);
        return mesh;
    }

    add(foundation);
    add(wheels, cylinder);
    const slabs = Array.from({ length: levels }, (_, level) => add(batch => floor(batch, level)));
    slabs.push(add(rooftop));
    const mast = add(tower);
    const jib = add(crane);
    const sun = new DirectionalLight(0xffecd9, 3.7);
    sun.position.set(-14, 28, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -20, right: 20, bottom: -19, top: 26, near: 0.1, far: 70 });
    sun.shadow.normalBias = 0.028;
    sun.shadow.bias = -0.0003;
    const rim = new DirectionalLight(0xffbe83, 1.6);
    rim.position.set(12, 9, -12);
    scene.add(sun, rim, new HemisphereLight(0xe1efff, 0x7485a1, 1.05));

    return {
        resize(width, height) {
            renderer.setSize(width, height, false);
        },
        render(angle, elevation, separation) {
            const aspect = canvas.width / canvas.height;
            const radius = Math.max(13.9 + separation * 2.9 + Math.max(0, elevation - 0.4) * 6, 13.6 / aspect);
            const center = 8.4 + separation * 2.7;
            camera.left = -radius * aspect;
            camera.right = radius * aspect;
            camera.top = radius;
            camera.bottom = -radius;
            camera.position.set(Math.sin(angle) * 50, center + elevation * 50, Math.cos(angle) * 50);
            camera.lookAt(0, center, 0);
            camera.updateProjectionMatrix();
            slabs.forEach((mesh, index) => {
                mesh.position.y = index * (height + separation * 1.22);
            });
            jib.position.y = separation * 6.1;
            mast.scale.y = 1 + jib.position.y / 16;
            renderer.render(scene, camera);
        },
        dispose() {
            scene.children.forEach(child => child.dispose?.());
            geometry.dispose();
            cylinder.dispose();
            material.dispose();
            renderer.dispose();
        },
    };
}
