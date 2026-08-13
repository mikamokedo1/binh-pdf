"use client";
import dynamic from 'next/dynamic';
const WatermarkPdfTool = dynamic(() => import('../../../components/WatermarkPdfTool'), { ssr: false });;
export default function WatermarkPdfEditorPage() { return <WatermarkPdfTool />; }
