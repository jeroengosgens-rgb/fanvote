import { Plus, Share2, ThumbsUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";

export default function HowItWorks() {
  const { t } = useLanguage();

  const steps = [
    {
      icon: Plus,
      title: t("howItWorks.step1Title"),
      description: t("howItWorks.step1Desc"),
      color: "from-[#003566] to-[#00A8E8]",
      iconBg: "bg-[#003566]",
      iconColor: "text-[#00A8E8]",
    },
    {
      icon: Share2,
      title: t("howItWorks.step2Title"),
      description: t("howItWorks.step2Desc"),
      color: "from-[#003566] to-[#00A8E8]",
      iconBg: "bg-[#003566]",
      iconColor: "text-[#00A8E8]",
    },
    {
      icon: ThumbsUp,
      title: t("howItWorks.step3Title"),
      description: t("howItWorks.step3Desc"),
      color: "from-[#003566] to-[#00A8E8]",
      iconBg: "bg-[#003566]",
      iconColor: "text-[#00A8E8]",
    },
  ];

  return (
    <section id="how-it-works" className="py-16 bg-gradient-to-b from-background to-muted/30" data-testid="section-how-it-works">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            {t("howItWorks.title")}
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t("howItWorks.subtitle")}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <Card 
                key={index} 
                className="relative border-2 hover-elevate active-elevate-2 transition-all duration-300"
                data-testid={`how-it-works-step-${index + 1}`}
              >
                <div className={`absolute top-0 left-0 right-0 h-2 bg-gradient-to-r ${step.color}`} />
                <CardContent className="pt-8 pb-6 px-6">
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className={`${step.iconBg} p-6 rounded-full`}>
                      <Icon className={`h-12 w-12 ${step.iconColor}`} />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-center gap-2">
                        <span className={`text-4xl font-bold bg-gradient-to-r ${step.color} bg-clip-text text-transparent`}>
                          {index + 1}
                        </span>
                      </div>
                      <h3 className="text-2xl font-bold">{step.title}</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
