import React from 'react';
import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudRain,
  CloudDrizzle,
  CloudLightning,
  CloudSnow,
  CloudFog,
  Wind,
  Snowflake,
  Zap,
} from 'lucide-react';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  code,
  isDay = true,
  className = 'w-6 h-6',
  size,
}) => {
  const iconProps = { className, size };

  switch (code) {
    case 0:
      return isDay ? (
        <Sun {...iconProps} className={`${className} text-amber-500 animate-spin-slow`} />
      ) : (
        <Moon {...iconProps} className={`${className} text-indigo-300`} />
      );
    case 1:
      return isDay ? (
        <CloudSun {...iconProps} className={`${className} text-amber-400`} />
      ) : (
        <CloudMoon {...iconProps} className={`${className} text-indigo-300`} />
      );
    case 2:
      return <CloudSun {...iconProps} className={`${className} text-amber-400`} />;
    case 3:
      return <Cloud {...iconProps} className={`${className} text-slate-400`} />;
    case 45:
    case 48:
      return <CloudFog {...iconProps} className={`${className} text-slate-300`} />;
    case 51:
    case 53:
    case 55:
      return <CloudDrizzle {...iconProps} className={`${className} text-cyan-400`} />;
    case 56:
    case 57:
      return <CloudDrizzle {...iconProps} className={`${className} text-blue-300`} />;
    case 61:
    case 63:
      return <CloudRain {...iconProps} className={`${className} text-blue-400`} />;
    case 65:
      return <CloudRain {...iconProps} className={`${className} text-blue-600`} />;
    case 66:
    case 67:
      return <CloudSnow {...iconProps} className={`${className} text-cyan-300`} />;
    case 71:
    case 73:
    case 75:
    case 77:
      return <Snowflake {...iconProps} className={`${className} text-sky-200`} />;
    case 80:
    case 81:
    case 82:
      return <CloudRain {...iconProps} className={`${className} text-blue-500`} />;
    case 85:
    case 86:
      return <CloudSnow {...iconProps} className={`${className} text-sky-300`} />;
    case 95:
    case 96:
    case 99:
      return <CloudLightning {...iconProps} className={`${className} text-purple-400`} />;
    default:
      return <Cloud {...iconProps} className={`${className} text-slate-400`} />;
  }
};
