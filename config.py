# config.py

# Number of channels for the board state encoding.
# Using 14 channels (6 piece types * 2 colors + 2 for turn/castling rules) by default.
# Can be increased to 18 or 119 later if more history/rules are needed.
INPUT_CHANNELS = 14
