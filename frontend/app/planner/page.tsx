import Planner from "@/components/Planner";
export default function PlannerPage() {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">MAKE ROOM FOR BETTER PLANS</div>
          <h1>Weather Planner</h1>
          <p>Look back. Plan ahead. Let the weather inform your next move.</p>
        </div>
      </div>
      <Planner />
    </>
  );
}
