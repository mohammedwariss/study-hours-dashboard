import { StudentData } from '../types';

export const calculateMean = (arr: number[]) => {
  if (arr.length === 0) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
};

export const calculateCorrelation = (x: number[], y: number[]) => {
  if (x.length === 0 || y.length === 0 || x.length !== y.length) return 0;
  
  const meanX = calculateMean(x);
  const meanY = calculateMean(y);
  
  let numerator = 0;
  let denomX = 0;
  let denomY = 0;
  
  for (let i = 0; i < x.length; i++) {
    const diffX = x[i] - meanX;
    const diffY = y[i] - meanY;
    numerator += diffX * diffY;
    denomX += diffX * diffX;
    denomY += diffY * diffY;
  }
  
  if (denomX === 0 || denomY === 0) return 0;
  return numerator / Math.sqrt(denomX * denomY);
};

export const calculateRegression = (x: number[], y: number[]) => {
  if (x.length === 0 || y.length === 0 || x.length !== y.length) return { slope: 0, intercept: 0 };
  
  const meanX = calculateMean(x);
  const meanY = calculateMean(y);
  
  let numerator = 0;
  let denominator = 0;
  
  for (let i = 0; i < x.length; i++) {
    const diffX = x[i] - meanX;
    numerator += diffX * (y[i] - meanY);
    denominator += diffX * diffX;
  }
  
  const slope = denominator === 0 ? 0 : numerator / denominator;
  const intercept = meanY - slope * meanX;
  
  return { slope, intercept };
};

export const calculateProbabilityOfImprovement = (students: StudentData[]) => {
  if (students.length === 0) return 0;
  
  const improvedCount = students.filter(s => 
    s.currentHours > s.prevHours && s.currentPercentage > s.prevPercentage
  ).length;
  
  return improvedCount / students.length;
};
