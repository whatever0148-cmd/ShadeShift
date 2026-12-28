## Two roofs, four bus stops

The bus stop with the longest line might already be in the shade. If your city can afford two roofs, where should they go?

In the morning example, Market and Library have the most riders. Put a roof at each and 216 passenger minutes of waiting still happen in direct sun. Move the Library roof to Gardens and that number drops to 48.

## Try to prove the plan wrong

Change to the afternoon. Library and Arcade now make the best pair. Then look at both hours together, since a city cannot move its shelters at lunch. The two busiest stops win again. Edit the rider counts and see whether the recommendation holds.

Choose Both hours and then Test rider counts ±20%. Each queue can grow or shrink independently. The original pair stays optimal in 12 of 16 combinations, including ties. In the worst of these examples it leaves 30 more passenger minutes exposed than the best alternative. These are stress cases, not probabilities.

## How the map makes the decision

ShadeShift projects the corners of each building onto flat ground using a model sun angle and building height. It tests each stop against the resulting polygons at twelve five minute intervals per hour. Riders arrive evenly and wait six minutes on average. The calculation counts direct sun at each sample and treats a roof as full shade.

The hard part was choosing a fair comparison. Both plans get the same two roofs. The model checks all six pairs, including the obvious choice. An independent ray intersection calculation agreed with the polygon test on all 768 combinations of building, stop and time in the example.

## Where this breaks

This block is fictional. The numbers describe the model. They do not measure temperatures or actual riders. A real pilot would need observed queues, local solar angles, access clearances, roof footprints and installation costs. I would check predicted shade against photos at the same times before using a ranking in a street plan.

## Credits

Muhammad Ahmad. OpenAI Codex generated the implementation, tests, design, copy and demo materials. The sample city and rider counts are synthetic. Planning references include [The Lab at DC](https://thelabprojects.dc.gov/bus-shelters) and [Rice's urban sustainability projects](https://news.rice.edu/news/2026/rice-urban-sustainability-hackathon-winners-announced).
