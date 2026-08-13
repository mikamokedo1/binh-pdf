"use client";
import dynamic from 'next/dynamic';
const CompressPdfTool = dynamic(() => import('../../../components/CompressPdfTool'), { ssr: false });;
export default function CompressPdfEditorPage() { return <CompressPdfTool />; }
