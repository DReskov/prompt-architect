import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, Sun, Circle, Square, Triangle } from "lucide-react";

interface LightPosition {
  name: string;
  x: number;
  y: number;
  angle: number;
  equipment: string;
  intensity: "high" | "medium" | "low";
  color?: string;
}

interface LightingDiagramProps {
  setupName: string;
  description?: string;
}

// Lighting setup configurations
const lightingConfigs: Record<string, LightPosition[]> = {
  "Rembrandt": [
    { name: "Key Light", x: 70, y: 25, angle: 45, equipment: "Softbox", intensity: "high" },
    { name: "Fill Light", x: 30, y: 40, angle: -30, equipment: "Reflector", intensity: "low" },
  ],
  "Butterfly": [
    { name: "Key Light", x: 50, y: 15, angle: 0, equipment: "Beauty Dish", intensity: "high" },
    { name: "Fill/Reflector", x: 50, y: 75, angle: 180, equipment: "Reflector", intensity: "medium" },
  ],
  "Split": [
    { name: "Key Light", x: 85, y: 50, angle: 90, equipment: "Softbox", intensity: "high" },
  ],
  "Loop": [
    { name: "Key Light", x: 65, y: 20, angle: 30, equipment: "Softbox", intensity: "high" },
    { name: "Fill Light", x: 35, y: 45, angle: -20, equipment: "Reflector", intensity: "low" },
  ],
  "Broad": [
    { name: "Key Light", x: 25, y: 30, angle: -45, equipment: "Softbox", intensity: "high" },
    { name: "Fill Light", x: 70, y: 50, angle: 30, equipment: "Reflector", intensity: "low" },
  ],
  "Short": [
    { name: "Key Light", x: 75, y: 30, angle: 45, equipment: "Softbox", intensity: "high" },
    { name: "Fill Light", x: 30, y: 50, angle: -30, equipment: "Reflector", intensity: "low" },
  ],
  "Clamshell": [
    { name: "Top Key", x: 50, y: 15, angle: 0, equipment: "Beauty Dish", intensity: "high" },
    { name: "Bottom Fill", x: 50, y: 70, angle: 180, equipment: "Softbox", intensity: "medium" },
  ],
  "High Key": [
    { name: "Key Light", x: 50, y: 20, angle: 0, equipment: "Large Softbox", intensity: "high" },
    { name: "Fill Left", x: 20, y: 40, angle: -45, equipment: "Softbox", intensity: "high" },
    { name: "Fill Right", x: 80, y: 40, angle: 45, equipment: "Softbox", intensity: "high" },
    { name: "Background", x: 50, y: 90, angle: 180, equipment: "Strip Light", intensity: "high" },
  ],
  "Low Key": [
    { name: "Key Light", x: 80, y: 30, angle: 60, equipment: "Spot Light", intensity: "high" },
  ],
  "Rim Light": [
    { name: "Key Light", x: 50, y: 20, angle: 0, equipment: "Softbox", intensity: "medium" },
    { name: "Rim Left", x: 15, y: 60, angle: -120, equipment: "Strip Light", intensity: "high" },
    { name: "Rim Right", x: 85, y: 60, angle: 120, equipment: "Strip Light", intensity: "high" },
  ],
  "Natural Window": [
    { name: "Window Light", x: 15, y: 50, angle: -90, equipment: "Window/Diffuser", intensity: "high" },
    { name: "Reflector", x: 85, y: 50, angle: 90, equipment: "Reflector", intensity: "low" },
  ],
  "Golden Hour": [
    { name: "Sun (Low)", x: 20, y: 70, angle: -60, equipment: "Natural Sun", intensity: "high", color: "#FFD700" },
    { name: "Reflector", x: 80, y: 40, angle: 45, equipment: "Gold Reflector", intensity: "medium", color: "#FFE4B5" },
  ],
  "Blue Hour": [
    { name: "Ambient", x: 50, y: 10, angle: 0, equipment: "Natural Sky", intensity: "low", color: "#4169E1" },
    { name: "LED Fill", x: 70, y: 50, angle: 45, equipment: "LED Panel", intensity: "medium" },
  ],
  "Ring Light": [
    { name: "Ring Light", x: 50, y: 25, angle: 0, equipment: "Ring Light", intensity: "high" },
  ],
  "Beauty": [
    { name: "Beauty Dish", x: 50, y: 15, angle: 0, equipment: "Beauty Dish", intensity: "high" },
    { name: "Fill Reflector", x: 50, y: 75, angle: 180, equipment: "White Reflector", intensity: "medium" },
    { name: "Hair Light", x: 50, y: 85, angle: 180, equipment: "Strip Light", intensity: "medium" },
  ],
  "Dramatic": [
    { name: "Hard Key", x: 80, y: 20, angle: 60, equipment: "Spot Light", intensity: "high" },
    { name: "Subtle Fill", x: 25, y: 60, angle: -40, equipment: "Reflector", intensity: "low" },
  ],
};

// Equipment icons
const EquipmentIcon = ({ equipment, size = 24 }: { equipment: string; size?: number }) => {
  switch (equipment.toLowerCase()) {
    case "softbox":
    case "large softbox":
      return <Square className="text-yellow-400" style={{ width: size, height: size }} />;
    case "beauty dish":
      return <Circle className="text-yellow-300" style={{ width: size, height: size }} />;
    case "reflector":
    case "white reflector":
    case "gold reflector":
      return <Circle className="text-gray-300" style={{ width: size, height: size }} strokeWidth={1} />;
    case "spot light":
      return <Triangle className="text-orange-400" style={{ width: size, height: size }} />;
    case "strip light":
      return <div className="bg-yellow-400 rounded" style={{ width: size * 0.3, height: size }} />;
    case "ring light":
      return <Circle className="text-yellow-200" style={{ width: size, height: size }} strokeWidth={3} />;
    case "led panel":
      return <Square className="text-blue-300" style={{ width: size, height: size }} />;
    case "window/diffuser":
    case "natural sun":
    case "natural sky":
      return <Sun className="text-yellow-500" style={{ width: size, height: size }} />;
    default:
      return <Lightbulb className="text-yellow-400" style={{ width: size, height: size }} />;
  }
};

export function LightingDiagram({ setupName, description }: LightingDiagramProps) {
  const [animatedLights, setAnimatedLights] = useState<LightPosition[]>([]);
  
  // Get the lighting configuration for this setup
  const config = lightingConfigs[setupName] || lightingConfigs["Rembrandt"];
  
  // Animate lights appearing
  useEffect(() => {
    setAnimatedLights([]);
    config.forEach((light, index) => {
      setTimeout(() => {
        setAnimatedLights(prev => [...prev, light]);
      }, index * 200);
    });
  }, [setupName]);

  const getIntensityColor = (intensity: string) => {
    switch (intensity) {
      case "high": return "bg-yellow-500";
      case "medium": return "bg-yellow-300";
      case "low": return "bg-yellow-100";
      default: return "bg-yellow-200";
    }
  };

  return (
    <Card className="bg-card/50 border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-yellow-400" />
          Lighting Diagram: {setupName}
        </CardTitle>
        {description && (
          <CardDescription className="text-xs">{description}</CardDescription>
        )}
      </CardHeader>
      <CardContent>
        {/* SVG Diagram */}
        <div className="relative bg-gradient-to-b from-gray-900 to-gray-800 rounded-lg overflow-hidden aspect-square max-w-[300px] mx-auto">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Grid lines */}
            <defs>
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />
            
            {/* Subject (person silhouette) */}
            <g transform="translate(50, 50)">
              {/* Head */}
              <circle cx="0" cy="-8" r="6" fill="rgba(147, 51, 234, 0.6)" stroke="rgba(147, 51, 234, 0.8)" strokeWidth="1" />
              {/* Body */}
              <ellipse cx="0" cy="5" rx="8" ry="12" fill="rgba(147, 51, 234, 0.4)" stroke="rgba(147, 51, 234, 0.6)" strokeWidth="1" />
              {/* Direction indicator */}
              <path d="M 0 -14 L 0 -18" stroke="rgba(255,255,255,0.5)" strokeWidth="1" markerEnd="url(#arrow)" />
              <text x="0" y="-20" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="3">FRONT</text>
            </g>
            
            {/* Light beams and positions */}
            {animatedLights.map((light, index) => {
              const subjectX = 50;
              const subjectY = 50;
              
              return (
                <g key={index} className="transition-all duration-500 ease-out" style={{ opacity: 1 }}>
                  {/* Light beam */}
                  <line
                    x1={light.x}
                    y1={light.y}
                    x2={subjectX}
                    y2={subjectY}
                    stroke={light.color || (light.intensity === "high" ? "rgba(255, 220, 100, 0.4)" : "rgba(255, 255, 255, 0.2)")}
                    strokeWidth={light.intensity === "high" ? 3 : light.intensity === "medium" ? 2 : 1}
                    strokeDasharray={light.equipment.includes("Reflector") ? "2,2" : "none"}
                  />
                  
                  {/* Light source indicator */}
                  <circle
                    cx={light.x}
                    cy={light.y}
                    r={light.intensity === "high" ? 5 : light.intensity === "medium" ? 4 : 3}
                    fill={light.color || "#FFD700"}
                    className="animate-pulse"
                    style={{ animationDelay: `${index * 0.2}s` }}
                  />
                  
                  {/* Light name */}
                  <text
                    x={light.x}
                    y={light.y - 8}
                    textAnchor="middle"
                    fill="white"
                    fontSize="3"
                    fontWeight="bold"
                  >
                    {light.name}
                  </text>
                </g>
              );
            })}
          </svg>
          
          {/* Compass */}
          <div className="absolute bottom-2 right-2 text-[8px] text-white/50">
            <div className="flex flex-col items-center">
              <span>↑ Camera</span>
            </div>
          </div>
        </div>
        
        {/* Legend */}
        <div className="mt-4 space-y-2">
          <p className="text-xs text-muted-foreground font-medium">Equipment Used:</p>
          <div className="flex flex-wrap gap-2">
            {config.map((light, index) => (
              <Badge 
                key={index} 
                variant="outline" 
                className="text-xs flex items-center gap-1"
              >
                <EquipmentIcon equipment={light.equipment} size={12} />
                <span>{light.name}: {light.equipment}</span>
                <span className={`w-2 h-2 rounded-full ${getIntensityColor(light.intensity)}`} />
              </Badge>
            ))}
          </div>
        </div>
        
        {/* Intensity Legend */}
        <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-yellow-500" /> High
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-yellow-300" /> Medium
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-yellow-100" /> Low
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
