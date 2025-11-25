import random

def parse_board(board_str):
    """
    ボードの状態を表す文字列を8x8の数値リスト（0または1）に変換します。
    「表」を0、「裏」を1とします。
    """
    board = []
    # 文字列を行ごとに分割し、各文字を0または1に変換
    rows = board_str.strip().split('\n')
    for row_str in rows:
        row = [1 if c == '裏' else 0 for c in row_str]
        board.append(row)
    return board

def format_board(board):
    """
    8x8の数値リストをボードの状態を表す文字列に変換します。
    """
    rows = []
    for row in board:
        rows.append("".join(['裏' if c == 1 else '表' for c in row]))
    return "\n".join(rows)

def calculate_xor_sum(board):
    """
    ボード上のすべての「裏」（1）のコインの位置番号のXOR合計を計算します。
    """
    xor_sum = 0
    for r in range(8):
        for c in range(8):
            if board[r][c] == 1:
                # (r, c) を0-63の一意の番号に変換
                position_number = r * 8 + c
                xor_sum ^= position_number
    return xor_sum

def Alice_action(correct_square):
    """
    Aliceのアクションをシミュレートします。
    ランダムなボードを生成し、Bobが正解を特定できるように1枚のコインを反転させます。

    入力：
        correct_square (str): "行-列"形式の正解のマスの位置（例: "3-2"）。

    出力：
        str: コインを1枚反転させた後のボードの状態。
    """
    # 1. 正解のマスの座標を0-63の数値に変換
    row_str, col_str = correct_square.split('-')
    # ユーザー入力は1ベースなので、0ベースに変換
    correct_row, correct_col = int(row_str) - 1, int(col_str) - 1
    secret_number = correct_row * 8 + correct_col

    # 2. 8x8のランダムなボードを生成（0: 表, 1: 裏）
    board = [[random.choice([0, 1]) for _ in range(8)] for _ in range(8)]

    # 3. 現在のボードのXOR合計を計算
    current_xor_sum = calculate_xor_sum(board)

    # 4. 反転すべきコインの位置を決定
    # 目標: final_xor_sum = secret_number
    # 関係式: final_xor_sum = current_xor_sum ^ flip_position
    # よって: flip_position = current_xor_sum ^ secret_number
    flip_position = current_xor_sum ^ secret_number

    flip_row = flip_position // 8
    flip_col = flip_position % 8

    # 5. 決定した位置のコインを反転
    board[flip_row][flip_col] = 1 - board[flip_row][flip_col]

    # 6. 最終的なボードを文字列として返す
    return format_board(board)

def Bob_action(board_state):
    """
    Bobのアクションをシミュレートします。
    Aliceが操作した後のボードの状態から、正解のマスを特定します。

    入力：
        board_state (str): Aliceが操作した後のボードの状態。

    出力：
        str: "行-列"形式で特定された正解のマスの位置。
    """
    # 1. ボードの文字列を数値のグリッドに変換
    board = parse_board(board_state)

    # 2. ボードのXOR合計を計算（これが正解の番号になる）
    secret_number = calculate_xor_sum(board)

    # 3. 正解の番号を"行-列"形式に変換
    correct_row = secret_number // 8
    correct_col = secret_number % 8

    # 0ベースから1ベースの座標に変換して返す
    return f"{correct_row + 1}-{correct_col + 1}"

if __name__ == '__main__':
    # デモンストレーション
    # 1. 看守が正解のマスをAliceに教える
    secret_square = "3-2"
    print(f"看守が指定した正解のマス: {secret_square}\n")

    # 2. Aliceが行動する
    final_board_state = Alice_action(secret_square)
    print("Aliceが1枚のコインを反転させ、Bobに以下のボードを見せる:")
    print(final_board_state)
    print("\n" + "="*20 + "\n")

    # 3. Bobが正解を推測する
    bob_guess = Bob_action(final_board_state)
    print(f"Bobはボードを見て、正解のマスを {bob_guess} と推測した。")

    # 4. 検証
    if bob_guess == secret_square:
        print("\n成功！Bobは正しく正解を当てました。")
    else:
        print("\n失敗。ロジックに問題があります。")
