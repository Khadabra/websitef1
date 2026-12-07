import { AstonDriverSpotlightSection } from '../components/kieran/AstonDriverSpotlightSection';
import { OverlapSplashSection } from '../components/kieran/OverlapSplashSection';
import { PageHeader } from '../components/kieran/SharedUI';

export function TeamPage() {
  return (
    <div className="bg-[#081F48]">
      <PageHeader
        index="02"
        eyebrow="The Team"
        title="Drivers, Racewear &amp; Helmet System"
        description="Fictional two-car Korean concept entry pairing Lee Jeong-Woo (#27) and Kim Hyun-Seok (#28) across shared wearpack geometry and three-angle HN-01 helmet graphics."
      />
      <AstonDriverSpotlightSection />
      <OverlapSplashSection />
    </div>
  );
}
