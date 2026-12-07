import type { Language } from './publication'

type Bilingual = Record<Language, string>

export const categoryRules: Record<number, Bilingual> = {
  1: {
    vi: 'Bảng 2×2 gồm 4 ô (1–4): mỗi bước nhảy sang một trong 3 ô còn lại theo phương ngang, dọc hoặc chéo.',
    en: '2×2 board (cells 1–4): each move jumps horizontally, vertically, or diagonally to one of the other 3 cells.',
  },
  2: {
    vi: 'Bốn đỉnh hình vuông ABCD: mỗi bước di chuyển dọc theo cạnh sang một trong 2 đỉnh kề với đỉnh đang đứng.',
    en: 'Vertices ABCD of a square: each step moves along an edge to one of the 2 adjacent vertices.',
  },
  3: {
    vi: 'Bàn cờ 3×3 tô đen–trắng: nhảy ngang, dọc hoặc chéo sang ô kề (tâm có 8 lựa chọn, giữa cạnh có 5, góc có 3).',
    en: '3×3 black-and-white chessboard: move to an adjacent horizontal, vertical, or diagonal square (8 at center, 5 at edge, 3 at corner).',
  },
  4: {
    vi: 'Tam giác đều ABC: mỗi bước đi dọc theo cạnh sang một trong 2 đỉnh còn lại.',
    en: 'Equilateral triangle ABC: each step moves along a side to one of the other 2 vertices.',
  },
  5: {
    vi: 'Lưới 3×3 đánh số từ 1 đến 9: mỗi bước nhảy sang ô kề ngang, dọc hoặc chéo, xét tính chẵn lẻ của các ô đi qua.',
    en: '3×3 grid numbered 1 to 9: jump to an adjacent horizontal, vertical, or diagonal cell and track the parity of visited numbers.',
  },
  6: {
    vi: 'Tổ ong 7 ô lục giác (ô 7 ở tâm, các ô 1–6 ở vành ngoài): mỗi bước sang một ô lục giác chung cạnh (tâm có 6 hướng, vành ngoài có 3).',
    en: 'Seven-cell honeycomb (cell 7 at the center, cells 1–6 on the outer ring): move across a shared edge (6 choices at center, 3 on ring).',
  },
  7: {
    vi: 'Đi trên cạnh lưới ô vuông: tại mỗi giao điểm chỉ đi sang phải hoặc đi lên trên để hướng tới đích.',
    en: 'Square-grid edges: at each intersection, move only right or up toward the target vertex.',
  },
}

export const problemNotes: Record<string, Bilingual> = {
  '1.1': {
    vi: 'Đi 4 bước trên bảng 2×2; xét biến cố quay trở lại đúng ô xuất phát sau bước thứ 4.',
    en: '4-step walk on the 2×2 board; examines returning to the starting cell on step 4.',
  },
  '1.2': {
    vi: 'Đi 4 bước trên bảng 2×2; xét biến cố vị trí sau bước 4 trùng với vị trí sau bước 1.',
    en: '4-step walk on the 2×2 board; examines landing after step 4 on the cell visited after step 1.',
  },
  '1.3': {
    vi: 'Đi 4 bước trên bảng 2×2; xét biến cố vị trí sau bước 4 trùng với vị trí sau bước 2.',
    en: '4-step walk on the 2×2 board; examines landing after step 4 on the cell visited after step 2.',
  },
  '1.4': {
    vi: 'Đi 5 bước trên bảng 2×2; xét biến cố quay trở lại đúng ô xuất phát sau bước thứ 5.',
    en: '5-step walk on the 2×2 board; examines returning to the starting cell on step 5.',
  },
  '1.5': {
    vi: 'Đi 5 bước trên bảng 2×2; xét biến cố vị trí sau bước 5 trùng với vị trí sau bước 1.',
    en: '5-step walk on the 2×2 board; examines matching the step-1 position after step 5.',
  },
  '1.6': {
    vi: 'Đi 5 bước trên bảng 2×2; xét biến cố vị trí sau bước 5 trùng với vị trí sau bước 2.',
    en: '5-step walk on the 2×2 board; examines matching the step-2 position after step 5.',
  },
  '1.7': {
    vi: 'Đi 5 bước trên bảng 2×2; xét biến cố vị trí sau bước 5 trùng với vị trí sau bước 3.',
    en: '5-step walk on the 2×2 board; examines matching the step-3 position after step 5.',
  },
  '1.8': {
    vi: 'Đi 6 bước trên bảng 2×2; xét biến cố quay trở lại đúng ô xuất phát sau bước thứ 6.',
    en: '6-step walk on the 2×2 board; examines returning to the starting cell on step 6.',
  },
  '1.9': {
    vi: 'Đi 6 bước trên bảng 2×2; xét biến cố vị trí sau bước 6 trùng với vị trí sau bước 1.',
    en: '6-step walk on the 2×2 board; examines matching the step-1 position after step 6.',
  },
  '2.1': {
    vi: 'Đi 4 bước dọc cạnh hình vuông ABCD; xét các hành trình quay về đỉnh xuất phát.',
    en: '4-step walk along square ABCD; examines paths returning to the starting vertex.',
  },
  '2.3': {
    vi: 'Đi 4 bước dọc cạnh hình vuông ABCD; xét điều kiện vị trí sau bước 4 trùng vị trí sau bước 2.',
    en: '4-step walk along square ABCD; position after step 4 matches position after step 2.',
  },
  '2.5': {
    vi: 'Đi 5 bước dọc cạnh hình vuông ABCD; xét điều kiện vị trí sau bước 5 trùng vị trí sau bước 1.',
    en: '5-step walk along square ABCD; position after step 5 matches position after step 1.',
  },
  '2.6': {
    vi: 'Đi 5 bước dọc cạnh hình vuông ABCD; xét điều kiện vị trí sau bước 5 trùng vị trí sau bước 3.',
    en: '5-step walk along square ABCD; position after step 5 matches position after step 3.',
  },
  '2.7': {
    vi: 'Đi 6 bước dọc cạnh hình vuông ABCD; xét các hành trình quay về đỉnh xuất phát.',
    en: '6-step walk along square ABCD; examines paths returning to the starting vertex.',
  },
  '2.9': {
    vi: 'Đi 6 bước dọc cạnh hình vuông ABCD; xét điều kiện vị trí sau bước 6 trùng vị trí sau bước 2.',
    en: '6-step walk along square ABCD; position after step 6 matches position after step 2.',
  },
  '3.1': {
    vi: 'Xuất phát từ ô chính giữa (màu đen) trên bàn cờ 3×3, khảo sát các đường đi hợp lệ gồm 3 bước.',
    en: 'Starting from the central black square on a 3×3 chessboard, explores valid 3-step walks.',
  },
  '3.2': {
    vi: 'Xuất phát từ ô chính giữa bàn cờ 3×3, đi 3 bước và quay trở lại đúng ô chính giữa.',
    en: 'Starting at the center of the 3×3 chessboard, take 3 steps and return to the center.',
  },
  '3.3': {
    vi: 'Xuất phát từ ô chính giữa bàn cờ 3×3, đi 3 bước và kết thúc tại một ô trắng ở giữa cạnh.',
    en: 'Starting at the center of the 3×3 chessboard, take 3 steps ending on a white edge-midpoint square.',
  },
  '3.4': {
    vi: 'Xuất phát từ ô chính giữa bàn cờ 3×3, đi 3 bước và kết thúc tại một ô đen ở góc.',
    en: 'Starting at the center of the 3×3 chessboard, take 3 steps ending on a black corner square.',
  },
  '3.5': {
    vi: 'Xuất phát từ một ô góc trên bàn cờ 3×3, phân loại các hành trình hợp lệ gồm 3 bước.',
    en: 'Starting from a corner square of the 3×3 chessboard, classifies valid 3-step walks.',
  },
  '3.6': {
    vi: 'Xuất phát từ một ô góc bàn cờ 3×3, đi 3 bước và quay trở về đúng ô góc ban đầu.',
    en: 'Starting from a corner of the 3×3 chessboard, take 3 steps returning to that same corner.',
  },
  '3.7': {
    vi: 'Xuất phát từ một ô góc bàn cờ 3×3, đi 3 bước và kết thúc tại ô trung tâm.',
    en: 'Starting from a corner of the 3×3 chessboard, take 3 steps ending at the central square.',
  },
  '3.8': {
    vi: 'Xuất phát từ một ô góc bàn cờ 3×3, đi 3 bước và kết thúc tại một ô trắng giữa cạnh.',
    en: 'Starting from a corner of the 3×3 chessboard, take 3 steps ending on a white edge square.',
  },
  '3.9a': {
    vi: 'Xuất phát từ một ô góc (màu đen), đi 3 bước và kết thúc tại một ô màu đen trên bàn cờ 3×3.',
    en: 'Starting from a black corner square, take 3 steps ending on any black square of the 3×3 board.',
  },
  '3.9b': {
    vi: 'Xuất phát từ một ô góc, đi 3 bước và kết thúc tại một trong bốn ô đen ở góc bàn cờ 3×3.',
    en: 'Starting from a corner square, take 3 steps ending on one of the four black corner squares.',
  },
  '4.1': {
    vi: 'Đi 5 bước giữa ba đỉnh tam giác đều ABC; xét biến cố quay về đúng đỉnh ban đầu.',
    en: '5-step walk on equilateral triangle ABC; examines returning to the starting vertex.',
  },
  '4.2': {
    vi: 'Đi 5 bước trên tam giác đều ABC; xét biến cố đỉnh sau bước 5 trùng với đỉnh sau bước 1.',
    en: '5-step walk on triangle ABC; vertex after step 5 matches vertex after step 1.',
  },
  '4.3': {
    vi: 'Đi 5 bước trên tam giác đều ABC; xét biến cố đỉnh sau bước 5 trùng với đỉnh sau bước 2.',
    en: '5-step walk on triangle ABC; vertex after step 5 matches vertex after step 2.',
  },
  '4.4': {
    vi: 'Đi 6 bước giữa ba đỉnh tam giác đều ABC; xét biến cố quay về đúng đỉnh ban đầu.',
    en: '6-step walk on equilateral triangle ABC; examines returning to the starting vertex.',
  },
  '4.5': {
    vi: 'Đi 6 bước trên tam giác đều ABC; xét biến cố đỉnh sau bước 6 trùng với đỉnh sau bước 1.',
    en: '6-step walk on triangle ABC; vertex after step 6 matches vertex after step 1.',
  },
  '4.6': {
    vi: 'Đi 6 bước trên tam giác đều ABC; xét biến cố đỉnh sau bước 6 trùng với đỉnh sau bước 2.',
    en: '6-step walk on triangle ABC; vertex after step 6 matches vertex after step 2.',
  },
  '5.1': {
    vi: 'Xuất phát từ ô trung tâm số 5 trên lưới 3×3 (1–9), khảo sát các hành trình 3 bước.',
    en: 'Starting at central cell 5 on the numbered 3×3 grid (1–9), explores 3-step walks.',
  },
  '5.2': {
    vi: 'Xuất phát từ ô 5, đi 3 bước sao cho các ô hạ cánh lần lượt mang số chẵn – lẻ – chẵn.',
    en: 'Starting at cell 5, take 3 steps landing on even – odd – even numbered cells in order.',
  },
  '5.3': {
    vi: 'Xuất phát từ ô 5, đi 3 bước sao cho tổng các số trên những ô hạ cánh là số chẵn.',
    en: 'Starting at cell 5, take 3 steps such that the sum of the visited cell numbers is even.',
  },
  '5.4': {
    vi: 'Xuất phát từ ô 5, đi 3 bước sao cho cả 3 lần hạ cánh đều rơi vào các ô mang số chẵn.',
    en: 'Starting at cell 5, take 3 steps landing exclusively on even-numbered cells.',
  },
  '5.5': {
    vi: 'Xuất phát từ ô 5, đi 3 bước sao cho trong 3 lần hạ cánh có đúng 1 ô mang số chẵn.',
    en: 'Starting at cell 5, take 3 steps visiting an even-numbered cell exactly once.',
  },
  '5.6': {
    vi: 'Xuất phát từ ô 5, đi 3 bước sao cho trong 3 lần hạ cánh có đúng 2 ô mang số chẵn.',
    en: 'Starting at cell 5, take 3 steps visiting even-numbered cells exactly twice.',
  },
  '5.7': {
    vi: 'Xuất phát từ ô 5, đi 3 bước sao cho có ít nhất 1 lần hạ cánh vào ô mang số chẵn.',
    en: 'Starting at cell 5, take 3 steps visiting at least one even-numbered cell.',
  },
  '5.8': {
    vi: 'Xuất phát từ ô góc số 1 trên lưới 3×3 (1–9), khảo sát các hành trình 3 bước.',
    en: 'Starting at corner cell 1 on the numbered 3×3 grid (1–9), explores 3-step walks.',
  },
  '5.9': {
    vi: 'Xuất phát từ ô góc số 1, đi 3 bước sao cho tổng các ô hạ cánh là một số lẻ.',
    en: 'Starting at corner cell 1, take 3 steps such that the sum of landed cells is odd.',
  },
  '5.10': {
    vi: 'Xuất phát từ ô góc số 1, đi 3 bước sao cho trong các lần hạ cánh có đúng 1 ô số lẻ.',
    en: 'Starting at corner cell 1, take 3 steps landing on an odd-numbered cell exactly once.',
  },
  '6.1': {
    vi: 'Khảo sát và phân loại các đường đi 3 bước trên lưới tổ ong 7 ô lục giác.',
    en: 'Explores and classifies 3-step walks on the seven-cell honeycomb grid.',
  },
  '6.2': {
    vi: 'Khảo sát các đường đi 4 bước trên lưới tổ ong 7 ô lục giác.',
    en: 'Explores 4-step walks on the seven-cell honeycomb grid.',
  },
  '6.3': {
    vi: 'Xuất phát từ ô tâm số 7 của lưới tổ ong, đi 3 bước và quay trở về đúng ô tâm 7.',
    en: 'Starting at central cell 7 of the honeycomb, take 3 steps and return to cell 7.',
  },
  '6.4': {
    vi: 'Xuất phát từ ô tâm số 7 của lưới tổ ong, đi 3 bước và kết thúc tại một ô mang số chẵn (2, 4, 6).',
    en: 'Starting at central cell 7 of the honeycomb, take 3 steps ending on an even cell (2, 4, 6).',
  },
  '6.5': {
    vi: 'Xuất phát từ ô tâm số 7 của lưới tổ ong, đi 3 bước và kết thúc tại một ô mang số lẻ (1, 3, 5, 7).',
    en: 'Starting at central cell 7 of the honeycomb, take 3 steps ending on an odd cell (1, 3, 5, 7).',
  },
  '7.1': {
    vi: 'Trên lưới ô vuông 2×2 (giao điểm A–I), đi 4 bước sang phải hoặc lên trên từ G đến C.',
    en: 'On a 2×2 square grid (vertices A–I), take 4 right/up steps from G to C.',
  },
  '7.2': {
    vi: 'Đi 4 bước sang phải hoặc lên trên từ G đến C trên lưới 2×2, không đi qua giao điểm bị chặn B.',
    en: 'Take 4 right/up steps from G to C on a 2×2 grid while avoiding blocked vertex B.',
  },
  '7.3': {
    vi: 'Đi 4 bước sang phải hoặc lên trên từ G đến C trên lưới 2×2, không đi qua giao điểm trung tâm E.',
    en: 'Take 4 right/up steps from G to C on a 2×2 grid without passing through central vertex E.',
  },
  '7.4': {
    vi: 'Trên lưới ô vuông 3×3 (giao điểm A–P), đi 6 bước sang phải hoặc lên trên từ M đến D (xét điều kiện qua G).',
    en: 'On a 3×3 square grid (vertices A–P), take 6 right/up steps from M to D (examining vertex G).',
  },
  '7.5': {
    vi: 'Đi 6 bước sang phải hoặc lên trên từ M đến D trên lưới 3×3 sao cho tránh giao điểm G.',
    en: 'Take 6 right/up steps from M to D on a 3×3 square grid while avoiding vertex G.',
  },
}
