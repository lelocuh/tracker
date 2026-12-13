LEVEL_THRESHOLDS = [0, 1, 2, 4, 6, 8, 10, 20]


def hours_needed_for_level(level: int) -> int:
    if level <= len(LEVEL_THRESHOLDS):
        return LEVEL_THRESHOLDS[level - 1]
    return LEVEL_THRESHOLDS[-1] + (level - len(LEVEL_THRESHOLDS)) * 10


def level_for_hours(total_hours: float) -> int:
    level = 1
    while total_hours >= hours_needed_for_level(level + 1):
        level += 1
    return level