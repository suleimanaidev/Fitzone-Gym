import LandingClient from './landing/LandingClient';

export const metadata = {
  title: 'FitZone Gym — Build a Stronger You',
  description:
    'Modern equipment, certified trainers and flexible membership plans at FitZone Gym. Explore programs, membership plans and our facility.'
};

export default function HomePage() {
  return <LandingClient />;
}
