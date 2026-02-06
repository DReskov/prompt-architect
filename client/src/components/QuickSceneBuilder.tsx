import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Wand2, MapPin, Sun, Cloud, Palette } from "lucide-react";

const LOCATIONS = [
  { value: "city-street", label: "City Street", description: "Urban environment with buildings and traffic" },
  { value: "beach", label: "Beach", description: "Sandy shore with ocean waves" },
  { value: "cafe", label: "Café", description: "Cozy coffee shop interior" },
  { value: "park", label: "Park", description: "Green nature with trees and paths" },
  { value: "rooftop", label: "Rooftop", description: "Urban rooftop with city skyline" },
  { value: "studio", label: "Studio", description: "Professional photography studio" },
  { value: "restaurant", label: "Restaurant", description: "Elegant dining establishment" },
  { value: "gym", label: "Gym", description: "Fitness center with equipment" },
  { value: "office", label: "Office", description: "Modern workplace environment" },
  { value: "hotel-lobby", label: "Hotel Lobby", description: "Luxurious hotel entrance" },
  { value: "mountain", label: "Mountain", description: "Scenic mountain landscape" },
  { value: "forest", label: "Forest", description: "Dense woodland setting" },
];

const TIME_OF_DAY = [
  { value: "golden-hour", label: "Golden Hour", description: "Warm sunset/sunrise light" },
  { value: "midday", label: "Midday", description: "Bright, direct sunlight" },
  { value: "blue-hour", label: "Blue Hour", description: "Soft twilight tones" },
  { value: "night", label: "Night", description: "Dark with artificial lights" },
  { value: "overcast", label: "Overcast", description: "Soft, diffused daylight" },
  { value: "morning", label: "Morning", description: "Fresh, early day light" },
];

const ATMOSPHERES = [
  { value: "energetic", label: "Energetic", description: "Dynamic, vibrant mood" },
  { value: "romantic", label: "Romantic", description: "Soft, intimate feeling" },
  { value: "professional", label: "Professional", description: "Clean, business-like" },
  { value: "mysterious", label: "Mysterious", description: "Moody, intriguing" },
  { value: "playful", label: "Playful", description: "Fun, lighthearted" },
  { value: "luxurious", label: "Luxurious", description: "Elegant, high-end" },
  { value: "casual", label: "Casual", description: "Relaxed, everyday" },
  { value: "dramatic", label: "Dramatic", description: "Bold, intense" },
];

const COLOR_SCHEMES = [
  { value: "warm", label: "Warm Tones", colors: ["#FF6B6B", "#FFA07A", "#FFD700"] },
  { value: "cool", label: "Cool Tones", colors: ["#4A90D9", "#6B8DD6", "#87CEEB"] },
  { value: "neutral", label: "Neutral", colors: ["#C4B7A6", "#A9A9A9", "#D3D3D3"] },
  { value: "vibrant", label: "Vibrant", colors: ["#FF1493", "#00CED1", "#FFD700"] },
  { value: "pastel", label: "Pastel", colors: ["#FFB6C1", "#B0E0E6", "#DDA0DD"] },
  { value: "monochrome", label: "Monochrome", colors: ["#2C2C2C", "#5C5C5C", "#8C8C8C"] },
];

interface QuickSceneBuilderProps {
  onBuild: (scene: {
    location: string;
    timeOfDay: string;
    atmosphere: string;
    colorScheme: string;
  }) => void;
}

export function QuickSceneBuilder({ onBuild }: QuickSceneBuilderProps) {
  const [location, setLocation] = useState("");
  const [timeOfDay, setTimeOfDay] = useState("");
  const [atmosphere, setAtmosphere] = useState("");
  const [colorScheme, setColorScheme] = useState("");

  const handleBuild = () => {
    const locationData = LOCATIONS.find(l => l.value === location);
    const timeData = TIME_OF_DAY.find(t => t.value === timeOfDay);
    const atmosphereData = ATMOSPHERES.find(a => a.value === atmosphere);
    const colorData = COLOR_SCHEMES.find(c => c.value === colorScheme);

    onBuild({
      location: locationData ? `${locationData.label} - ${locationData.description}` : "",
      timeOfDay: timeData ? `${timeData.label} lighting - ${timeData.description}` : "",
      atmosphere: atmosphereData ? `${atmosphereData.label} atmosphere - ${atmosphereData.description}` : "",
      colorScheme: colorData ? `${colorData.label} color palette` : "",
    });
  };

  const isComplete = location && timeOfDay && atmosphere;

  return (
    <Card className="border-purple-500/30 bg-card/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wand2 className="h-5 w-5 text-purple-400" />
          Quick Scene Builder
        </CardTitle>
        <CardDescription>
          Build your scene visually by selecting options
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 sm:space-y-4 md:space-y-6">
        {/* Location */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            Location
          </Label>
          <Select value={location} onValueChange={setLocation}>
            <SelectTrigger className="bg-background/50">
              <SelectValue placeholder="Choose a location..." />
            </SelectTrigger>
            <SelectContent>
              {LOCATIONS.map((loc) => (
                <SelectItem key={loc.value} value={loc.value}>
                  <div className="flex flex-col">
                    <span>{loc.label}</span>
                    <span className="text-xs text-muted-foreground">{loc.description}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Time of Day */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Sun className="h-4 w-4 text-muted-foreground" />
            Time of Day / Lighting
          </Label>
          <Select value={timeOfDay} onValueChange={setTimeOfDay}>
            <SelectTrigger className="bg-background/50">
              <SelectValue placeholder="Choose lighting..." />
            </SelectTrigger>
            <SelectContent>
              {TIME_OF_DAY.map((time) => (
                <SelectItem key={time.value} value={time.value}>
                  <div className="flex flex-col">
                    <span>{time.label}</span>
                    <span className="text-xs text-muted-foreground">{time.description}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Atmosphere */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Cloud className="h-4 w-4 text-muted-foreground" />
            Atmosphere / Mood
          </Label>
          <Select value={atmosphere} onValueChange={setAtmosphere}>
            <SelectTrigger className="bg-background/50">
              <SelectValue placeholder="Choose atmosphere..." />
            </SelectTrigger>
            <SelectContent>
              {ATMOSPHERES.map((atm) => (
                <SelectItem key={atm.value} value={atm.value}>
                  <div className="flex flex-col">
                    <span>{atm.label}</span>
                    <span className="text-xs text-muted-foreground">{atm.description}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Color Scheme */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-muted-foreground" />
            Color Scheme (Optional)
          </Label>
          <Select value={colorScheme} onValueChange={setColorScheme}>
            <SelectTrigger className="bg-background/50">
              <SelectValue placeholder="Choose colors..." />
            </SelectTrigger>
            <SelectContent>
              {COLOR_SCHEMES.map((scheme) => (
                <SelectItem key={scheme.value} value={scheme.value}>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1">
                      {scheme.colors.map((color, i) => (
                        <div
                          key={i}
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <span>{scheme.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Build Button */}
        <Button
          onClick={handleBuild}
          disabled={!isComplete}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
        >
          <Wand2 className="mr-2 h-4 w-4" />
          Apply to Scene
        </Button>
      </CardContent>
    </Card>
  );
}
