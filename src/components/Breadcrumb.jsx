'use client';
import React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumb({ items = [], style = {} }) {
  return (
    <nav aria-label="breadcrumb" style={{ marginBottom: '24px', ...style }}>
      <ol style={{ 
        display: 'flex', 
        alignItems: 'center', 
        flexWrap: 'wrap', 
        listStyle: 'none', 
        padding: 0, 
        margin: 0,
        fontSize: '0.9rem',
        color: '#6b7280'
      }}>
        <li style={{ display: 'flex', alignItems: 'center' }}>
          <Link href="/" style={{ color: '#4f46e5', textDecoration: 'none', display: 'flex', alignItems: 'center', transition: 'color 0.2s' }}
                onMouseEnter={(e) => e.target.style.color = '#3730a3'}
                onMouseLeave={(e) => e.target.style.color = '#4f46e5'}>
            <Home size={16} style={{ marginRight: '6px' }} />
            Trang chủ
          </Link>
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={index} style={{ display: 'flex', alignItems: 'center' }}>
              <ChevronRight size={16} style={{ margin: '0 8px', color: '#9ca3af' }} />
              {isLast || !item.href ? (
                <span style={{ color: '#111827', fontWeight: '500' }}>{item.label}</span>
              ) : (
                <Link href={item.href} style={{ color: '#4f46e5', textDecoration: 'none', transition: 'color 0.2s' }}
                      onMouseEnter={(e) => e.target.style.color = '#3730a3'}
                      onMouseLeave={(e) => e.target.style.color = '#4f46e5'}>
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
