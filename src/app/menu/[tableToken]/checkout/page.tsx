import React from 'react';
import CheckoutPageClient from './CheckoutPageClient';

interface PageProps {
  params: Promise<{
    tableToken: string;
  }>;
}

export default async function CheckoutPage({ params }: PageProps) {
  const { tableToken } = await params;
  return <CheckoutPageClient tableToken={tableToken} />;
}
