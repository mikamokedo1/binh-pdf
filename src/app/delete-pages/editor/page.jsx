"use client";
import dynamic from 'next/dynamic';
const DeletePagesTool = dynamic(() => import('../../../components/DeletePagesTool'), { ssr: false });;
export default function DeletePagesEditorPage() { return <DeletePagesTool />; }
