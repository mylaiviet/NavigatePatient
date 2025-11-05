'use client';

import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Eye, Zap, Target, DollarSign } from "lucide-react";
import { useEffect, useState } from "react";

interface LensInfo {
  [key: string]: string;
}

export const ScriptGuide = () => {
  const [lensInfo, setLensInfo] = useState<LensInfo>({});

  useEffect(() => {
    // Load lens info from virtual_agents data
    const loadLensInfo = async () => {
      try {
        const response = await fetch('/api/lens-info');
        if (response.ok) {
          const data = await response.json();
          setLensInfo(data);
        } else {
          // Fallback to default data
          setLensInfo({
            cataract: "A cataract lens procedure replaces a cloudy natural lens with a clear artificial one. It is quick, painless, and vision usually improves within days.",
            monofocal: "Monofocal lenses provide clear vision at one distance (usually far). You may still need glasses for reading or intermediate tasks.",
            multifocal: "Multifocal lenses provide vision at multiple distances, reducing dependence on glasses for both near and far vision.",
            toric: "Toric lenses correct astigmatism in addition to nearsightedness or farsightedness, providing sharper vision.",
            recovery: "Most patients see improvement within 24-48 hours. Full recovery typically takes 4-6 weeks. Follow your doctor's drop schedule and avoid strenuous activities.",
          });
        }
      } catch (error) {
        console.error('Error loading lens info:', error);
        // Use fallback data
        setLensInfo({
          cataract: "A cataract lens procedure replaces a cloudy natural lens with a clear artificial one. It is quick, painless, and vision usually improves within days.",
          monofocal: "Monofocal lenses provide clear vision at one distance (usually far). You may still need glasses for reading or intermediate tasks.",
          multifocal: "Multifocal lenses provide vision at multiple distances, reducing dependence on glasses for both near and far vision.",
          toric: "Toric lenses correct astigmatism in addition to nearsightedness or farsightedness, providing sharper vision.",
        });
      }
    };

    loadLensInfo();
  }, []);

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
        <Eye className="h-5 w-5 text-primary" />
        IOL Education Guide
      </h3>

      <Tabs defaultValue="options" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="options" className="text-xs">Options</TabsTrigger>
          <TabsTrigger value="benefits" className="text-xs">Benefits</TabsTrigger>
          <TabsTrigger value="comparison" className="text-xs">Compare</TabsTrigger>
          <TabsTrigger value="cost" className="text-xs">Cost</TabsTrigger>
        </TabsList>

        <ScrollArea className="h-[300px] mt-4">
          <TabsContent value="options" className="space-y-4">
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <h4 className="font-semibold text-sm text-foreground mb-2 flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  Standard Monofocal IOL
                </h4>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  {lensInfo.monofocal || "Provides clear vision at one distance (usually far). Reading glasses typically needed. Fully covered by Medicare and most insurance plans."}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <h4 className="font-semibold text-sm text-foreground mb-2 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  Toric IOL (Astigmatism Correction)
                </h4>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  {lensInfo.toric || "Corrects astigmatism for sharper vision without glasses. Reduces dependence on corrective lenses for distance vision."}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <h4 className="font-semibold text-sm text-foreground mb-2 flex items-center gap-2">
                  <Eye className="h-4 w-4 text-primary" />
                  Multifocal IOL
                </h4>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  {lensInfo.multifocal || "Provides clear vision at multiple distances (near, intermediate, far). Reduces need for reading glasses. May have glare in low light."}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <h4 className="font-semibold text-sm text-foreground mb-2">
                  Extended Depth of Focus (EDOF)
                </h4>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  Enhanced range of vision with less glare than multifocal. Ideal for active patients who drive at night frequently.
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="benefits" className="space-y-3">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-sm text-foreground mb-2">For Active Lifestyle</h4>
                <ul className="space-y-2 text-sm text-foreground/80">
                  <li>• Enhanced independence from glasses</li>
                  <li>• Better quality of life for daily activities</li>
                  <li>• Improved confidence and safety</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-sm text-foreground mb-2">For Night Driving</h4>
                <ul className="space-y-2 text-sm text-foreground/80">
                  <li>• EDOF lenses reduce halos and glare</li>
                  <li>• Clearer vision in low-light conditions</li>
                  <li>• Better contrast sensitivity</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-sm text-foreground mb-2">For Reading & Computer</h4>
                <ul className="space-y-2 text-sm text-foreground/80">
                  <li>• Multifocal provides excellent near vision</li>
                  <li>• Less dependence on reading glasses</li>
                  <li>• Smooth transition between distances</li>
                </ul>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="comparison" className="space-y-3">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 text-xs font-semibold text-muted-foreground">Feature</th>
                    <th className="text-center py-2 text-xs font-semibold text-muted-foreground">Standard</th>
                    <th className="text-center py-2 text-xs font-semibold text-muted-foreground">Premium</th>
                  </tr>
                </thead>
                <tbody className="text-foreground/80">
                  <tr className="border-b border-border/50">
                    <td className="py-3">Distance Vision</td>
                    <td className="text-center">✓</td>
                    <td className="text-center">✓</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="py-3">Near Vision</td>
                    <td className="text-center">-</td>
                    <td className="text-center">✓</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="py-3">Astigmatism</td>
                    <td className="text-center">-</td>
                    <td className="text-center">✓</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="py-3">Night Vision</td>
                    <td className="text-center">Good</td>
                    <td className="text-center">Excellent</td>
                  </tr>
                  <tr>
                    <td className="py-3">Glasses Need</td>
                    <td className="text-center">High</td>
                    <td className="text-center">Low</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="cost" className="space-y-3">
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50">
                <div className="flex items-start gap-3">
                  <DollarSign className="h-5 w-5 text-primary mt-0.5" />
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm text-foreground">Insurance Coverage</h4>
                    <p className="text-sm text-foreground/80 leading-relaxed">
                      Medicare and most insurance plans cover the cost of standard cataract surgery 
                      with a monofocal lens completely.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-muted/50">
                <h4 className="font-semibold text-sm text-foreground mb-2">Premium IOL Options</h4>
                <ul className="space-y-2 text-sm text-foreground/80">
                  <li>• <span className="font-medium">Toric (Astigmatism):</span> $1,500 - $2,500 per eye</li>
                  <li>• <span className="font-medium">Multifocal:</span> $2,500 - $3,500 per eye</li>
                  <li>• <span className="font-medium">EDOF:</span> $2,000 - $3,000 per eye</li>
                </ul>
                <p className="text-xs text-muted-foreground mt-3">
                  *Out-of-pocket costs may vary by practice and insurance plan
                </p>
              </div>

              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <h4 className="font-semibold text-sm text-foreground mb-2">Long-term Value</h4>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  Consider the lifetime cost of glasses vs. one-time premium IOL investment. 
                  Many patients find premium IOLs cost-effective over 5-10 years.
                </p>
              </div>
            </div>
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </Card>
  );
};

