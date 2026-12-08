function getPalette() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  if (isDark) {
    return {
      bg: '#141413',
      surface: '#1D1C1A',
      ambient: '#47433D',
      gridMinor: '#2A2825',
      gridAxis: '#5A554E',
      vision: '#D85A3F',
      visionMuted: '#6E372B',
      language: '#E5A95C',
      languageMuted: '#6B5232',
      fused: '#FAF8F5',
      fusedMuted: '#78736A',
      ldaPlane: '#D85A3F',
      stem: '#3B3833',
      neighbor: '#78736A',
    };
  }
  return {
    bg: '#FAF8F5',
    surface: '#F2EFE9',
    ambient: '#635F58',
    gridMinor: '#DFDBD2',
    gridAxis: '#9A9489',
    vision: '#C84B31',
    visionMuted: '#D69E92',
    language: '#8C5A2B',
    languageMuted: '#C9B29B',
    fused: '#141413',
    fusedMuted: '#8A857C',
    ldaPlane: '#C84B31',
    stem: '#C8C2B6',
    neighbor: '#8A857C',
  };
}