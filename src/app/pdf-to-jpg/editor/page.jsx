"use client";
import dynamic from 'next/dynamic';
const PdfToJpgTool = dynamic(() => import('../../../components/PdfToJpgTool'), { ssr: false });;
export default function PdfToJpgEditorPage() { return <PdfToJpgTool />; }
