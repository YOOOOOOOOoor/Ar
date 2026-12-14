import { Canvas, useFrame } from '@react-three/fiber/native';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useRef, useState, type MutableRefObject } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import * as THREE from 'three';

type ViewState = { azimuth: number; elevation: number; distance: number };

function Room({ view, onFps }: { view: MutableRefObject<ViewState>; onFps: (fps: number) => void }) {
  const frameCount = useRef(0);
  const lastReport = useRef(0);

  useFrame(({ clock, camera }) => {
    const currentView = view.current;
    const target = new THREE.Vector3(0, 1.35, 0);
    const cameraPosition = new THREE.Vector3(
      currentView.distance * Math.sin(currentView.azimuth) * Math.cos(currentView.elevation),
      1.35 + currentView.distance * Math.sin(currentView.elevation),
      currentView.distance * Math.cos(currentView.azimuth) * Math.cos(currentView.elevation),
    );
    camera.position.copy(cameraPosition);
    camera.lookAt(target);

    frameCount.current += 1;
    const now = clock.elapsedTime;
    if (now - lastReport.current >= 1) {
      onFps(Math.round(frameCount.current / (now - lastReport.current || 1)));
      frameCount.current = 0;
      lastReport.current = now;
    }
  });

  const floorGrid = useMemo(() => new THREE.GridHelper(5.5, 11, '#a99a89', '#d8d0c5'), []);
  return (
    <>
      <color attach="background" args={['#f5f2ed']} />
      <ambientLight intensity={1.6} />
      <directionalLight position={[3, 7, 4]} intensity={2.2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[5.5, 4]} />
        <meshStandardMaterial color="#e9e1d5" roughness={0.92} />
      </mesh>
      <primitive object={floorGrid} position={[0, 0.012, 0]} />
      {/* Open front keeps the interior visible while validating the room geometry. */}
      <mesh position={[0, 1.4, -2]} receiveShadow>
        <boxGeometry args={[5.5, 2.8, 0.12]} />
        <meshStandardMaterial color="#d2c7b8" roughness={0.88} />
      </mesh>
      <mesh position={[-2.69, 1.4, 0]} receiveShadow>
        <boxGeometry args={[0.12, 2.8, 4]} />
        <meshStandardMaterial color="#e5ddd2" roughness={0.9} />
      </mesh>
      <mesh position={[2.69, 1.4, 0]} receiveShadow>
        <boxGeometry args={[0.12, 2.8, 4]} />
        <meshStandardMaterial color="#e5ddd2" roughness={0.9} />
      </mesh>
    </>
  );
}

export default function App() {
  const view = useRef<ViewState>({ azimuth: 0.45, elevation: 0.42, distance: 8 });
  const [fps, setFps] = useState(0);
  const previousPinch = useRef<number | null>(null);
  const previousDrag = useRef<{ x: number; y: number } | null>(null);
  const responder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (event) => {
      const touches = event.nativeEvent.touches;
      previousPinch.current = touches.length > 1 ? touchDistance(touches) : null;
      previousDrag.current = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY };
    },
    onPanResponderMove: (event) => {
      const touches = event.nativeEvent.touches;
      if (touches.length > 1) {
        previousDrag.current = null;
        const distance = touchDistance(touches);
        if (previousPinch.current !== null) {
          const change = (previousPinch.current - distance) * 0.012;
          view.current.distance = THREE.MathUtils.clamp(view.current.distance + change, 4.5, 13);
        }
        previousPinch.current = distance;
      } else {
        previousPinch.current = null;
        const previous = previousDrag.current;
        const deltaX = previous ? event.nativeEvent.pageX - previous.x : 0;
        const deltaY = previous ? event.nativeEvent.pageY - previous.y : 0;
        previousDrag.current = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY };
        view.current.azimuth -= deltaX * 0.006;
        view.current.elevation = THREE.MathUtils.clamp(view.current.elevation + deltaY * 0.004, 0.12, 1.05);
      }
    },
    onPanResponderRelease: () => { previousPinch.current = null; previousDrag.current = null; },
  }), []);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.brand}>ar</Text>
        <View style={styles.phase}><View style={styles.dot} /><Text style={styles.phaseText}>TECHNICAL PREVIEW</Text></View>
      </View>
      <View style={styles.titleBlock}>
        <Text style={styles.eyebrow}>PHASE 0 · RENDERING PROOF</Text>
        <Text style={styles.title}>A room, in three dimensions.</Text>
        <Text style={styles.subtitle}>Drag to orbit · Pinch to zoom</Text>
      </View>
      <View style={styles.canvasFrame}>
        <Canvas style={StyleSheet.absoluteFill} camera={{ position: [5, 4, 7], fov: 42 }}>
          <Room view={view} onFps={setFps} />
        </Canvas>
        <View style={styles.gestureLayer} {...responder.panHandlers} />
        <View style={styles.dimension}><Text style={styles.dimensionText}>5.5 × 4.0 m</Text></View>
        <View style={styles.fps}><Text style={styles.fpsText}>{fps ? `${fps} FPS` : '… FPS'}</Text></View>
      </View>
      <View style={styles.footer}>
        <View style={styles.footerLine} />
        <Text style={styles.footerTitle}>Manual room builder</Text>
        <Text style={styles.footerText}>A lightweight interior preview to validate native 3D rendering and camera controls.</Text>
      </View>
    </View>
  );
}

function touchDistance(touches: readonly { pageX: number; pageY: number }[]) {
  const [a, b] = touches;
  return Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f2ed', paddingTop: 56, paddingHorizontal: 24 },
  header: { height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { color: '#252a28', fontSize: 30, lineHeight: 34, fontWeight: '600', letterSpacing: -2 },
  phase: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  dot: { height: 7, width: 7, borderRadius: 4, backgroundColor: '#66816e' },
  phaseText: { color: '#6e746e', fontSize: 9, letterSpacing: 1.35, fontWeight: '600' },
  titleBlock: { marginTop: 36, marginBottom: 24 },
  eyebrow: { color: '#8b7662', fontSize: 10, letterSpacing: 1.55, fontWeight: '700' },
  title: { marginTop: 10, color: '#292d2a', fontSize: 27, lineHeight: 33, letterSpacing: -0.8, fontWeight: '500' },
  subtitle: { marginTop: 8, color: '#85857e', fontSize: 13 },
  canvasFrame: { flex: 1, minHeight: 300, maxHeight: 510, borderRadius: 24, overflow: 'hidden', backgroundColor: '#eee9e1' },
  gestureLayer: { ...StyleSheet.absoluteFill, backgroundColor: 'transparent' },
  dimension: { position: 'absolute', top: 16, left: 16, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.82)', paddingHorizontal: 12, paddingVertical: 8 },
  dimensionText: { color: '#575d56', fontSize: 11, fontWeight: '600', letterSpacing: 0.2 },
  fps: { position: 'absolute', right: 16, top: 16, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.72)', paddingHorizontal: 10, paddingVertical: 7 },
  fpsText: { color: '#777b73', fontSize: 9, fontVariant: ['tabular-nums'], letterSpacing: 0.3 },
  footer: { paddingTop: 22, paddingBottom: 32 },
  footerLine: { width: 28, height: 2, backgroundColor: '#b5a38e', marginBottom: 13 },
  footerTitle: { color: '#3d423e', fontSize: 14, fontWeight: '600' },
  footerText: { marginTop: 6, maxWidth: 310, color: '#85857e', fontSize: 12, lineHeight: 18 },
});
