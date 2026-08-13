"use client";
import dynamic from 'next/dynamic';
const ProtectPdfTool = dynamic(() => import('../../../components/ProtectPdfTool'), { ssr: false });;
export default function ProtectPdfEditorPage() { return <ProtectPdfTool />; }
