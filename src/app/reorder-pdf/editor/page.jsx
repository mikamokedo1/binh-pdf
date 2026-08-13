"use client";
import dynamic from 'next/dynamic';
const ReorderPdfTool = dynamic(() => import('../../../components/ReorderPdfTool'), { ssr: false });;
export default function ReorderPdfEditorPage() { return <ReorderPdfTool />; }
