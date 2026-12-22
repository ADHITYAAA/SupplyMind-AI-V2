const PATHS = {
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  truck: 'M3 6h11v9H3zM14 10h4l3 3v2h-7zM7.5 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM18 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z',
  box: 'M12 3l9 4.5v9L12 21l-9-4.5v-9L12 3zM3.5 7.5L12 12l8.5-4.5M12 12v9',
  warehouse: 'M3 21V10l9-6 9 6v11H3zM9 21v-7h6v7',
  stack: 'M12 3l8 4-8 4-8-4 8-4zM4 12l8 4 8-4M4 16l8 4 8-4',
  file: 'M6 3h8l5 5v13H6zM14 3v5h5',
  ship: 'M4 19l1.5-6h13L20 19M6 13V6h9l2 7M3 19c1.5 1.5 3 1.5 4.5 0s3-1.5 4.5 0 3 1.5 4.5 0 3-1.5 4.5 0',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6',
  upload: 'M12 16V4M7 9l5-5 5 5M5 20h14',
  spark: 'M12 2l1.8 5.6L19 9l-5.2 1.9L12 16l-1.8-5.1L5 9l5.2-1.4L12 2zM19 15l.9 2.7L22 18l-2.1.8L19 21l-.9-2.2L16 18l2.1-.3L19 15z',
  network: 'M12 3a2 2 0 100 4 2 2 0 000-4zM5 18a2 2 0 100 4 2 2 0 000-4zM19 18a2 2 0 100 4 2 2 0 000-4zM12 7v6M12 13L6 17M12 13l6 4',
  report: 'M5 3h14v18H5zM9 12v5M12 8v9M15 15v2',
  users: 'M9 11a3 3 0 100-6 3 3 0 000 6zM3 21c0-3.3 2.7-6 6-6s6 2.7 6 6M16 11a3 3 0 100-6M15 15c2.8.3 5 2.8 5 6',
  bell: 'M6 9a6 6 0 1112 0c0 4 1.5 5.5 1.5 5.5H4.5S6 13 6 9zM9.5 18a2.5 2.5 0 005 0',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4.4 3.6-8 8-8s8 3.6 8 8',
  logout: 'M9 3H5a1 1 0 00-1 1v16a1 1 0 001 1h4M16 17l5-5-5-5M21 12H9',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-4.3-4.3',
  crown: 'M3 8l4 3 5-6 5 6 4-3-2 11H5L3 8zM5 21h14',
  cart: 'M3 4h2l2.4 12.4a2 2 0 002 1.6h8.2a2 2 0 002-1.6L21 8H6M9 21a1 1 0 100-2 1 1 0 000 2zM18 21a1 1 0 100-2 1 1 0 000 2z'
}

export default function NavIcon({ name, className = 'h-4.5 w-4.5' }) {
  const d = PATHS[name]
  if (!d) return null
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={d} />
    </svg>
  )
}
