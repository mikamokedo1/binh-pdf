"use client";
import dynamic from 'next/dynamic';
const JpgToPdfTool = dynamic(() => import('../../../components/JpgToPdfTool'), { ssr: false });;
export default function JpgToPdfEditorPage() { return <JpgToPdfTool />; }
