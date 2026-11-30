import type { GridPosition } from "./game-state.ts";

export function chooseTargetPosition(
  occupiedPositions: readonly GridPosition[],
  random: () => number = Math.random,
): GridPosition {
  const head = occupiedPositions[0];
  if (!head) {
    throw new Error("Cannot place a target without a snake segment.");
  }

  const occupied = new Set(
    occupiedPositions.map(({ x, y, z }) => `${x},${y},${z}`),
  );
  if (head.y < 0) {
    return chooseFloorTarget(occupiedPositions, head, occupied, random);
  }

  const maximumOccupiedRadius = occupiedPositions.reduce(
    (maximum, position) =>
      Math.max(
        maximum,
        Math.abs(position.x - head.x),
        Math.abs(position.y - head.y),
        Math.abs(position.z - head.z),
      ),
    0,
  );

  for (let radius = 1; radius <= maximumOccupiedRadius + 1; radius += 1) {
    const candidates: GridPosition[] = [];
    for (let x = -radius; x <= radius; x += 1) {
      for (let y = -radius; y <= radius; y += 1) {
        for (let z = -radius; z <= radius; z += 1) {
          if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) !== radius) {
            continue;
          }

          const candidate = {
            x: head.x + x,
            y: head.y + y,
            z: head.z + z,
          };
          if (
            candidate.y >= 0 &&
            !occupied.has(`${candidate.x},${candidate.y},${candidate.z}`)
          ) {
            candidates.push(candidate);
          }
        }
      }
    }

    if (candidates.length > 0) {
      return chooseRandomCandidate(candidates, random);
    }
  }

  return chooseFloorTarget(occupiedPositions, head, occupied, random);
}

function chooseFloorTarget(
  occupiedPositions: readonly GridPosition[],
  head: GridPosition,
  occupied: ReadonlySet<string>,
  random: () => number,
): GridPosition {
  const floorCandidates: GridPosition[] = [];
  for (
    let offset = -occupiedPositions.length;
    offset <= occupiedPositions.length;
    offset += 1
  ) {
    const candidate = { x: head.x + offset, y: 0, z: head.z };
    if (!occupied.has(`${candidate.x},${candidate.y},${candidate.z}`)) {
      floorCandidates.push(candidate);
    }
  }
  if (floorCandidates.length === 0) {
    throw new Error("Unable to find an unoccupied target position.");
  }
  return chooseRandomCandidate(floorCandidates, random);
}

function chooseRandomCandidate(
  candidates: readonly GridPosition[],
  random: () => number,
): GridPosition {
  const sample = random();
  if (!Number.isFinite(sample) || sample < 0 || sample > 1) {
    throw new RangeError(
      "Target placement random source must return a value between 0 and 1.",
    );
  }
  const index = Math.min(
    Math.floor(sample * candidates.length),
    candidates.length - 1,
  );
  return candidates[index];
}
