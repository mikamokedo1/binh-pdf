"use client";
import dynamic from 'next/dynamic';
const SplitPdfTool = dynamic(() => import('../../../components/SplitPdfTool'), { ssr: false });;
export default function SplitPdfEditorPage() { return <SplitPdfTool />; }
