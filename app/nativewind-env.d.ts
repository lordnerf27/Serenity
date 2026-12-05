/// <reference types="nativewind/types" />

// TypeScript 6 rejects side-effect imports without declarations; global.css is compiled by NativeWind's Metro plugin.
declare module '*.css';
