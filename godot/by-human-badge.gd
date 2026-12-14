#    Copyright 2026 nnda <talk@nnda.dev>
#    SPDX-License-Identifier: CC0-1.0

@tool
@icon("res://heart.svg")
extends HBoxContainer
class_name ByHumanBadge

## Animated badge, for project that are made with love, by human.

## The text of the badge.[br]
## e.g. [code]'Made'[/code], [code]'Created'[/code], or [code]'Developed'[/code].
@export var text: String = "Made":
    set(val):
        text = val
        if _label_made:
            _label_made.text = text

@export_group("Color")

## The default text color.
@export var text_color: Color = Color.WHITE

## The text color of the [code]'with ♥︎'[/code] part.[br]
## Note that the heart icon is treated separately, and its color is based on the [member heart_icon] image.
@export var text_color_with_love: Color = Color("#ffa0b8"):
    set(val):
        if _label_with_love:
            _label_with_love.add_theme_color_override(&"font_color", val)
        text_color_with_love = val

## The text color of the [code]'by human'[/code] part.
@export var text_color_by_human: Color = Color("#ffdd52"):
    set(val):
        if _label_by_human:
            _label_by_human.add_theme_color_override(&"font_color", val)
        text_color_by_human = val

## The heart icon image of the [code]'with ♥︎'[/code] part.
@export_file("*.svg", "*.png") var heart_icon: String = "res://heart.svg":
    set(val):
        var valid := true

        if Engine.is_editor_hint():
            if FileAccess.file_exists(val):
                push_error("ByHumanBadge: %s does not exists" % val)
                valid = false
            if val.is_empty():
                push_error("ByHumanBadge: heart_icon is invalid")
                valid = false

        if valid and _label_image_with_love:
            _label_image_with_love.texture = load(val)

@export_group("Animation")

## If [code]true[/code], the badge will animate when it enters the scene.
@export var autoplay: bool = true

## If [code]true[/code], the badge's animation will loop indefinitely. Otherwise, it'll run once.
@export var loops: bool = true

## The duration of the badge's text transition in seconds.
@export var duration: float = 1:
    set(val):
        duration = val
        _tween_start()

## The duration of how long each [code]'with ♥︎'[/code] and [code]'by human'[/code] part will be shown in seconds.
@export var delay: float = .5:
    set(val):
        delay = val
        _tween_start()

## Badge animation's easing
@export var easing: Tween.EaseType = Tween.EASE_OUT:
    set(val):
        easing = val
        _tween_start()

## Badge animation's transition
@export var transition: Tween.TransitionType = Tween.TRANS_QUINT:
    set(val):
        transition = val
        _tween_start()

var _label_made: Label
var _container_again: Control
var _container_with_by: VBoxContainer
var _label_with_love: Label
var _label_image_with_love: TextureRect
var _label_by_human: Label

var _line_height: int
var _tween: Tween

## Emitted when the animation finished. Will never emit if [member loops] is [code]true[/code].
signal animation_finished

func _init() -> void:
    _label_made = Label.new()
    _label_made.text = text

    _container_again = Control.new()
    _container_with_by = VBoxContainer.new()

    _label_with_love = Label.new()
    _label_with_love.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
    _label_with_love.text = "with"
    _label_with_love.add_theme_color_override(&"font_color", text_color_with_love)

    _label_image_with_love = TextureRect.new()

    _label_by_human = Label.new()
    _label_by_human.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
    _label_by_human.text = "by human"
    _label_by_human.add_theme_color_override(&"font_color", text_color_by_human)

func _enter_tree() -> void:
    add_child(_label_made, false, Node.INTERNAL_MODE_FRONT)

    _label_image_with_love.texture = load(heart_icon)
    _label_with_love.add_child(_label_image_with_love, false, Node.INTERNAL_MODE_FRONT)

    _container_with_by.add_child(_label_with_love, false, Node.INTERNAL_MODE_FRONT)
    _container_with_by.add_child(_label_by_human, false, Node.INTERNAL_MODE_FRONT)

    _container_again.add_child(_container_with_by, false, Node.INTERNAL_MODE_FRONT)
    add_child(_container_again, false, Node.INTERNAL_MODE_FRONT)

func _ready() -> void:
    _container_again.clip_contents = true
    _container_again.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    _container_again.custom_minimum_size.x = _container_with_by.size.x

    _label_image_with_love.position.x = _label_with_love.size.x + get_theme_constant(&"separation")

    _line_height = (
        #_label_with_love.size.y +
        _label_with_love.get_line_height(1) +
        _container_with_by.get_theme_constant(&"separation")
    )

    if autoplay:
        _tween_start()

func play() -> void:
    if _tween:
        if not _tween.is_running():
            _tween.play()
        else:
            _tween_start()

func pause() -> void:
    if _tween:
        _tween.pause()

func _tween_start() -> void:
    if _tween:
        _tween.kill()

    _tween = create_tween()

    _tween.set_ease(easing)
    _tween.set_trans(transition)
    _tween.set_loops(-1 if loops else 1)

    if not loops:
        _tween.finished.connect(animation_finished.emit)

    _tween.tween_property(
        _container_with_by,
        ^"position:y",
        -_line_height,
        duration,
    ).set_delay(delay)

    _tween.tween_property(
        _container_with_by,
        ^"position:y",
        0,
        duration,
    ).set_delay(delay)
