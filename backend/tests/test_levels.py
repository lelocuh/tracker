from levels import hours_needed_for_level, level_for_hours


def test_new_user_is_level_one():
    assert level_for_hours(0) == 1


def test_levels_follow_thresholds():
    assert level_for_hours(1) == 2
    assert level_for_hours(3.9) == 3
    assert level_for_hours(4) == 4


def test_levels_after_twenty_hours_keep_growing():
    assert hours_needed_for_level(8) == 20
    assert hours_needed_for_level(9) == 30
    assert level_for_hours(35) == 9