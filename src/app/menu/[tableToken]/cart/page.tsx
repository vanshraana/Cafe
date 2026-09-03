import React from 'react';
import CartPageClient from './CartPageClient';

interface PageProps {
  params: Promise<{
    tableToken: string;
  }>;
}

export default async function CartPage({ params }: PageProps) {
  const { tableToken } = await params;
  return <CartPageClient tableToken={tableToken} />;
}
