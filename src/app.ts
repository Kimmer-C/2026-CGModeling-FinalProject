//25KX503 キム　チェヒョン

import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

class ThreeJSContainer {
    private scene!: THREE.Scene;
    private light!: THREE.DirectionalLight;
    private bigReelcloud!: THREE.Points;
    private smallReelcloud!: THREE.Points;
    constructor() {

    }

    // 画面部分の作成(表示する枠ごとに)*
    public createRendererDOM = (width: number, height: number, cameraPos: THREE.Vector3) => {
        const renderer = new THREE.WebGLRenderer();
        renderer.setSize(width, height);
        renderer.setClearColor(new THREE.Color(0x10131c));
        renderer.shadowMap.enabled = true; //シャドウマップを有効にする
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        //カメラの設定
        const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        camera.position.copy(cameraPos);
        camera.lookAt(new THREE.Vector3(20, 2, 0));

        const orbitControls = new OrbitControls(camera, renderer.domElement);
        orbitControls.target.set(20, 2, 0);
        
        this.createScene();
        // 毎フレームのupdateを呼んで，render
        // reqestAnimationFrame により次フレームを呼ぶ
        const render: FrameRequestCallback = (_time) => {
            orbitControls.update();

            renderer.render(this.scene, camera);
            requestAnimationFrame(render);
        }
        requestAnimationFrame(render);

        renderer.domElement.style.cssFloat = "left";
        renderer.domElement.style.margin = "10px";
        return renderer.domElement;
    }

    // シーンの作成(全体で1回)
    private createScene = () => {

        //바닥
        this.scene = new THREE.Scene();
        const floor = -1.35;
        const floorGeometry = new THREE.PlaneGeometry(50, 40);
        const floorMaterial = new THREE.MeshStandardMaterial({color: 0x332f2b, roughness: 1.0, side: THREE.DoubleSide});        const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial);
        floorMesh.rotateX(-Math.PI / 2);
        floorMesh.position.set(18, floor, 0);
        floorMesh.receiveShadow = true;
        this.scene.add(floorMesh);

        //오브젝트 관리 - AI도움
        const objectGroup = new THREE.Group();
        objectGroup.position.set(0, 0, 4.5);
        this.scene.add(objectGroup);

        //영사기
        const projector = new THREE.Group();

            const projectorBodyGeometry = new THREE.BoxGeometry(4.0, 2.0, 2.0);
            const projectorBodyMaterial = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.5, metalness: 0.5 });
            const projectorBodyMesh = new THREE.Mesh(projectorBodyGeometry, projectorBodyMaterial);
            projectorBodyMesh.position.set(0, 2.7, 0);
            projectorBodyMesh.castShadow = true;
            projector.add(projectorBodyMesh);

            //영사기 받침과 다리
            const projectorMaterial = new THREE.MeshStandardMaterial({color: 0x171a21, roughness: 0.35,metalness: 0.8});
            
            const projectorStandGeometry = new THREE.CylinderGeometry(0.25, 0.25, 0.55, 16);
            const projectorStandMesh = new THREE.Mesh(projectorStandGeometry, projectorMaterial);
            projectorStandMesh.position.set(0, 1.45, 0);
            projectorStandMesh.castShadow = true;
            projector.add(projectorStandMesh);
            const legGeometry = new THREE.CylinderGeometry(0.09, 0.12, 3.0, 10);
            //왼쪽
            const leftLeg = new THREE.Mesh(legGeometry, projectorMaterial);
            leftLeg.position.set(-0.55, 0.15, 0.25);
            leftLeg.rotation.z = -0.35;
            leftLeg.castShadow = true;
            projector.add(leftLeg);
            //오른쪽
            const rightLeg = new THREE.Mesh(legGeometry,projectorMaterial);    
            rightLeg.position.set(0.55, 0.15, 0.25);
            rightLeg.rotation.z = 0.35;
            rightLeg.castShadow = true;
            projector.add(rightLeg);
            //뒤쪽
            const backLeg = new THREE.Mesh(legGeometry,projectorMaterial);
            backLeg.position.set(0, 0.15, -0.45);
            backLeg.rotation.x = 0.3;
            backLeg.castShadow = true;
            projector.add(backLeg);  

            //영사기 렌즈
            //영사기의 바깥 렌즈 통
            const lensGeometry = new THREE.CylinderGeometry(0.52, 0.4, 1.4, 24);
            const lens = new THREE.Mesh(lensGeometry, projectorMaterial);
            lens.rotation.z = -Math.PI / 2;
            lens.position.set(2.55, 2.75, 0);
            lens.castShadow = true;
            projector.add(lens);

            //영사기의 안쪽 렌즈
            const LensGeometry = new THREE.CylinderGeometry(0.43, 0.43, 0.08, 24);
            const LensMaterial = new THREE.MeshBasicMaterial({color: 0xffd580});
            const lensGlass = new THREE.Mesh(LensGeometry, LensMaterial);
            lensGlass.rotation.z = -Math.PI / 2;
            lensGlass.position.set(3.28, 2.75, 0);
            projector.add(lensGlass);

        //필름 릴
        const generateFilmSprite = () => {
            
            const canvas = document.createElement('canvas');
            canvas.width=16;
            canvas.height = 16;

            const context = canvas.getContext('2d')!;
            const gradient = context.createRadialGradient(canvas.width / 2, canvas.height / 2, 0, canvas.width / 2, canvas.height / 2, canvas.width / 2);
            gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
            gradient.addColorStop(0.2, "rgba(255, 209, 138, 1)");
            gradient.addColorStop(0.4, "rgba(100, 60, 20, 1)");
            gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
            
            context.fillStyle = gradient;
            context.fillRect(0, 0, canvas.width, canvas.height);
            
            // 텍스처 생성
            const texture = new THREE.Texture(canvas);
            texture.needsUpdate = true;
            return texture;  
        }    
        // Particle Cloud
        const createFilmPoints =(geom: THREE.BufferGeometry) => {
            geom.deleteAttribute('uv');

            const material = new THREE.PointsMaterial({
                color: 0xffffff,
                size: 0.15,
                transparent: true,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                map: generateFilmSprite()
            });
            return new THREE.Points(geom, material);
        }
        
        //큰필름
        this.bigReelcloud = createFilmPoints(new THREE.TorusGeometry(0.85, 0.05, 6, 24)); 
        this.bigReelcloud.position.set(-0.95,4.75,0);
        projector.add(this.bigReelcloud);
        //작은필름
        this.smallReelcloud = createFilmPoints(new THREE.TorusGeometry(0.7,0.05,6,24));
        this.smallReelcloud.position.set(0.9,4.55,0);
        projector.add(this.smallReelcloud);

        //금속판 
        const reelPlateMaterial = new THREE.MeshStandardMaterial({color: 0x5b554c, roughness: 0.35, metalness: 0.8});
        
        const createReelPlate = (radius: number,holeDistance: number,holeRadius:number) => {
            //바깥쪽 원
            const plateShape = new THREE.Shape();
            plateShape.absarc(0, 0, radius, 0, Math.PI * 2, false);

            //구멍 5개_AI도움
            for (let i = 0; i < 5; i++) {
                const angle = (Math.PI * 2 / 5) * i;
                const holeX = Math.cos(angle) * holeDistance;
                const holeY = Math.sin(angle) * holeDistance;
                const holePath = new THREE.Path();

                holePath.absarc(holeX, holeY, holeRadius, 0, Math.PI * 2, true);
                plateShape.holes.push(holePath);
            }

            //얇은 두께 추가
            const plateGeometry = new THREE.ExtrudeGeometry(plateShape, {depth: 0.06,bevelEnabled: false,curveSegments: 32});
            const plateMesh = new THREE.Mesh(plateGeometry,reelPlateMaterial);
            plateMesh.castShadow = true;
            return plateMesh;
        }

        //큰 필름 릴 판
        const bigReelPlate = createReelPlate(0.7, 0.42, 0.13);
        bigReelPlate.position.set(-0.95, 4.75, 0);
        projector.add(bigReelPlate);

        //작은 필름 릴 판
        const smallReelPlate = createReelPlate(0.55, 0.33, 0.1);
        smallReelPlate.position.set(0.9,4.55, 0);
        projector.add(smallReelPlate);


        //릴테두리 만들기
        const reelMaterial = new THREE.MeshStandardMaterial({color: 0x6f6254, roughness: 0.35, metalness: 0.8});
        
        const bigReelGeometry = new THREE.TorusGeometry(0.75, 0.05, 8, 32);
        const bigReelMesh = new THREE.Mesh(bigReelGeometry, reelMaterial);
        
        this.bigReelcloud.name = "bigReel";
        bigReelMesh.position.set(-0.95,4.75,0);
        bigReelMesh.castShadow = true;
        projector.add(bigReelMesh);

        const smallReelGeometry = new THREE.TorusGeometry(0.6, 0.05, 8, 32);
        const smallReelMesh = new THREE.Mesh(smallReelGeometry, reelMaterial);
        
        this.smallReelcloud.name = "smallReel";
        smallReelMesh.position.set(0.9,4.55,0);
        smallReelMesh.castShadow = true;
        projector.add(smallReelMesh);

        const projectorScale = 0.65;
        projector.scale.set(projectorScale, projectorScale, projectorScale);
        projector.position.y = -0.5;
        objectGroup.add(projector);

        //스크린만들기
        const screenGeometry = new THREE.PlaneGeometry(8.0, 6.85);
        const screenMaterial = new THREE.MeshBasicMaterial({color: 0xffe7b0, transparent: true, opacity: 0.18, side: THREE.DoubleSide});
        const screenMesh = new THREE.Mesh(screenGeometry, screenMaterial);
        screenMesh.rotation.y = Math.PI / 2;
        screenMesh.position.set(10, 2.1, 0);
        objectGroup.add(screenMesh);
        

        //프레임 만들기
        const frameMaterial = new THREE.MeshStandardMaterial({color: 0x303030, roughness: 0.5, metalness: 0.6});
        
        const topFrameGeometry = new THREE.BoxGeometry(8.0, 0.1, 0.2);
        const topFrameMesh = new THREE.Mesh(topFrameGeometry, frameMaterial);
        topFrameMesh.rotation.y = Math.PI / 2;
        topFrameMesh.position.set(10, 5.5, 0);
        objectGroup.add(topFrameMesh);

        const bottomFrameGeometry = new THREE.BoxGeometry(8.0, 0.1, 0.2);
        const bottomFrameMesh = new THREE.Mesh(bottomFrameGeometry, frameMaterial);
        bottomFrameMesh.rotation.y = Math.PI / 2;
        bottomFrameMesh.position.set(10, -1.35, 0);
        objectGroup.add(bottomFrameMesh);

        const leftFrameGeometry = new THREE.BoxGeometry(0.2, 6.85, 0.2);
        const leftFrameMesh = new THREE.Mesh(leftFrameGeometry, frameMaterial);
        leftFrameMesh.position.set(10, 2.1, -3.9);
        objectGroup.add(leftFrameMesh);

        const rightFrameGeometry = new THREE.BoxGeometry(0.2, 6.85, 0.2);
        const rightFrameMesh = new THREE.Mesh(rightFrameGeometry, frameMaterial);
        rightFrameMesh.position.set(10, 2.1, 3.9);
        objectGroup.add(rightFrameMesh);

        //빛 만들기
        const projectionLightGeometry = new THREE.ConeGeometry(5.0, 7.5, 4, 1, true);
        const projectionLightMaterial = new THREE.MeshBasicMaterial({color: 0xffc96b, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending});
        const projectionLightMesh = new THREE.Mesh(projectionLightGeometry, projectionLightMaterial);
        projectionLightMesh.rotateZ(Math.PI / 2);
        projectionLightMesh.rotateY(Math.PI / 4);
        projectionLightMesh.position.set(6.1, 1.8, 0);
        objectGroup.add(projectionLightMesh)

        //사람 만들기
        const person = new THREE.Group();

        //몸통
        const BodyMaterial = new THREE.MeshStandardMaterial({color: 0x202224});
        const BodyGeometry =  new THREE.BoxGeometry(0.7, 1.5, 1.0);
        const BodyMesh = new THREE.Mesh(BodyGeometry, BodyMaterial);
        BodyMesh.name = "body";
        BodyMesh.position.set(0, 2.25, 0);
        BodyMesh.castShadow = true;
        person.add(BodyMesh);

        //다리
        const legMaterial = new THREE.MeshStandardMaterial({ color: 0x303746});
        const LegGeometry =  new THREE.BoxGeometry(0.7, 1.4, 0.3);
        const LeftLeg = new THREE.Mesh(LegGeometry, legMaterial);
        LeftLeg.position.set(0, 0.8, 0.25);
        
        LeftLeg.castShadow = true;
        person.add(LeftLeg);
        const RightLeg = new THREE.Mesh(LegGeometry, legMaterial);
        RightLeg.position.set(0, 0.8, -0.25);
        RightLeg.castShadow = true;
        person.add(RightLeg);

        //팔
        const armGeometry = new THREE.BoxGeometry(0.35, 1.4, 0.3);
        const leftArm = new THREE.Mesh(armGeometry, BodyMaterial);
        leftArm.position.set(0, 2.15, 0.65);
        leftArm.castShadow = true;
        leftArm.name = "leftArm";
        person.add(leftArm);
        const rightArm = new THREE.Mesh(armGeometry, BodyMaterial);
        rightArm.name = "rightArm";
        rightArm.position.set(0, 2.15, -0.65);
        rightArm.castShadow = true;
        person.add(rightArm);

        //얼굴
        const faceMaterial = new THREE.MeshStandardMaterial({ color: 0xf0c4a2});
        const neckGeometry = new THREE.CylinderGeometry(0.18, 0.18, 0.25, 12);
        const neckMesh = new THREE.Mesh(neckGeometry, faceMaterial);
        neckMesh.position.set(0, 3.1, 0);
        neckMesh.castShadow = true;
        person.add(neckMesh);

        //머리
        const headGeometry = new THREE.SphereGeometry(0.5, 16, 12);
        const headMesh = new THREE.Mesh(headGeometry, faceMaterial);
        headMesh.position.set(0, 3.55, 0);
        headMesh.castShadow = true;
        person.add(headMesh);

        //손
        const handGeometry = new THREE.SphereGeometry(0.15, 12, 8);
        const leftHand = new THREE.Mesh(handGeometry, faceMaterial);
        leftHand.position.set(0, 1.3, 0.65);
        person.add(leftHand);
        const rightHand = new THREE.Mesh(handGeometry, faceMaterial);
        rightHand.position.set(0, 1.3, -0.65);
        person.add(rightHand);

        //머리카락
        const hairMaterial = new THREE.MeshStandardMaterial({ color: 0x3b2922});
        const hairGeometry = new THREE.SphereGeometry(0.55, 16, 12);
        const hairMesh = new THREE.Mesh(hairGeometry, hairMaterial);
        hairMesh.position.set(-0.12, 3.62, 0);
        hairMesh.castShadow = true;
        person.add(hairMesh);

        //복제를 위한 이름표
        person.name = "person";
        person.position.set(11.3, floor, 0);
        objectGroup.add(person);

        //씬2
        const objectGroup2 = objectGroup.clone();
        objectGroup2.position.set(11.5, 0, 0);
        const teenagerPerson = objectGroup2.getObjectByName("person");
        if (teenagerPerson) {
            teenagerPerson.scale.set(0.84, 0.84, 0.84);
            //10대 인물의 새로운 옷 재질
            const teenagerBodyMaterial = new THREE.MeshStandardMaterial({color: 0x526f9e});

            const teenagerBody = teenagerPerson.getObjectByName("body");
            const teenagerLeftArm = teenagerPerson.getObjectByName("leftArm");
            const teenagerRightArm = teenagerPerson.getObjectByName("rightArm");

            if (teenagerBody instanceof THREE.Mesh) {
                teenagerBody.material = teenagerBodyMaterial;
            }

            if (teenagerLeftArm instanceof THREE.Mesh) {
                teenagerLeftArm.material = teenagerBodyMaterial;
            }

            if (teenagerRightArm instanceof THREE.Mesh) {
                teenagerRightArm.material = teenagerBodyMaterial;
            }
        }
        this.scene.add(objectGroup2);

        //씬3
        const objectGroup3 = objectGroup.clone();
        objectGroup3.position.set(24, 0, -4.5);
        const childPerson = objectGroup3.getObjectByName("person");
        
        if (childPerson) {
            childPerson.scale.set(0.68, 0.68, 0.68);
            //어린아이의 노란색 상의
            const childBodyMaterial = new THREE.MeshStandardMaterial({color: 0xe6b85c});

            const teenagerBody = childPerson.getObjectByName("body");
            const teenagerLeftArm = childPerson.getObjectByName("leftArm");
            const teenagerRightArm = childPerson.getObjectByName("rightArm");

            if (teenagerBody instanceof THREE.Mesh) {
                teenagerBody.material = childBodyMaterial;
            }

            if (teenagerLeftArm instanceof THREE.Mesh) {
                teenagerLeftArm.material = childBodyMaterial;
            }

            if (teenagerRightArm instanceof THREE.Mesh) {
                teenagerRightArm.material = childBodyMaterial;
            }
        }       
        this.scene.add(objectGroup3);
        
        //어린이소품
        const ballGeometry = new THREE.SphereGeometry(0.32, 16, 12);
        const ballMaterial = new THREE.MeshStandardMaterial({color: 0xd65c4a});
        const ballMesh = new THREE.Mesh(ballGeometry, ballMaterial);
        ballMesh.position.set(11.3, floor + 0.32, 1.0);
        ballMesh.castShadow = true;
        objectGroup3.add(ballMesh);

        //10대소품
        const bagpackMaterial = new THREE.MeshStandardMaterial({ color: 0x202224});
        const bagpackGeometry = new THREE.BoxGeometry(0.5, 1.5, 0.8);
        const bagpackMesh = new THREE.Mesh(bagpackGeometry, bagpackMaterial);
        bagpackMesh.position.set(22.3, 0.5, -4.5);
        bagpackMesh.castShadow = true;
        objectGroup.add(bagpackMesh);

        const bookMaterial = new THREE.MeshStandardMaterial({ color: 0xb94f4f});
        const bookGeometry = new THREE.BoxGeometry(0.65, 0.55, 0.3);
        const bookMesh = new THREE.Mesh(bookGeometry, bookMaterial);
        bookMesh.position.set(11.2, -0.5, -0.5);
        bookMesh.castShadow = true;
        objectGroup2.add(bookMesh);

        //20대소품
        const bagMaterial = new THREE.MeshStandardMaterial({ color: 0x5b3a2d});
        const bagGeometry = new THREE.BoxGeometry(0.65, 0.55, 0.3);
        const bagMesh = new THREE.Mesh(bagGeometry, bagMaterial);
        bagMesh.position.set(-0.2, -0.56, 5.18);
        bagMesh.castShadow = true;
        objectGroup2.add(bagMesh);

        const strapGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.3, 8);
        const strapMesh = new THREE.Mesh(strapGeometry, bagMaterial);
        strapMesh.position.set(-0.2, -0.28, 5.18);
        strapMesh.rotateX(-Math.PI / 2);
        strapMesh.rotateZ(-Math.PI / 2);
        strapMesh.castShadow = true;
        objectGroup2.add(strapMesh);

        //릴 복사
        const bigReel2 = objectGroup2.getObjectByName("bigReel");
        const smallReel2 = objectGroup2.getObjectByName("smallReel");

        const bigReel3 = objectGroup3.getObjectByName("bigReel");
        const smallReel3 = objectGroup3.getObjectByName("smallReel");

        //라이트 설정
        this.light = new THREE.DirectionalLight(0xffd7aa, 1.3);
        this.light.position.set(5, 12, 8);
        this.light.castShadow = true;

        this.light.target.position.set(18, 0, 0);
        this.scene.add(this.light);
        this.scene.add(this.light.target);

        this.light.shadow.camera.left = -40;
        this.light.shadow.camera.right = 40;
        this.light.shadow.camera.top = 25;
        this.light.shadow.camera.bottom = -25;
        this.light.shadow.camera.near = 0.1;
        this.light.shadow.camera.far = 100;

        this.light.shadow.mapSize.set(2048, 2048);
        this.light.shadow.camera.updateProjectionMatrix();
        
        const ambientLight = new THREE.AmbientLight(0x4d5870, 0.25);
        this.scene.add(ambientLight);
    
        // 매 프레임마다 update를 호출해 업데이트
        // reqestAnimationFrame을 이용해 다음 프레임을 호출한다
        const timer = new THREE.Timer();
        const update: FrameRequestCallback = (_time) => {
            timer.update(); //delta time 계산
            const deltaTime = timer.getDelta();
            this.bigReelcloud.rotation.z -= 0.6 * deltaTime;
            this.smallReelcloud.rotation.z -= 0.8 * deltaTime;
            
            if (bigReel2) {
                bigReel2.rotation.z -= 0.6 * deltaTime;
            }

            if (smallReel2) {
                smallReel2.rotation.z -= 0.8 * deltaTime;
            }

            if (bigReel3) {
                bigReel3.rotation.z -= 0.6 * deltaTime;
            }

            if (smallReel3) {
                smallReel3.rotation.z -= 0.8 * deltaTime;
            }

            requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }
}

window.addEventListener("DOMContentLoaded", init);

function init() {
    const container = new ThreeJSContainer();

    const viewport = container.createRendererDOM(1280, 960, new THREE.Vector3(-1, 1, 6.5));    document.body.appendChild(viewport);
    }
