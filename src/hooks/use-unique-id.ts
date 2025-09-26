'use client';

import { useState } from 'react';

let idCounter = 0;
const generateId = () => {
  idCounter += 1;
  return idCounter.toString();
};

export function useUniqueId() {
  const [id] = useState(generateId);
  return id;
}

export function useIdGenerator() {
    return () => `id-${generateId()}`;
}