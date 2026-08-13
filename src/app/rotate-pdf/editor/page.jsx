"use client";
import dynamic from 'next/dynamic';
const RotatePdfTool = dynamic(() => import('../../../components/RotatePdfTool'), { ssr: false });;
export default function RotatePdfEditorPage() { return <RotatePdfTool />; }
