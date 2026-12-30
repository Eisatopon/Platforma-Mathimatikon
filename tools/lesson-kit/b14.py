from PIL import Image
im = [Image.open(f'b{i}.png').convert('RGB') for i in range(21)]
w = im[0].width; h = max(i.height for i in im)
c = Image.new('RGB', ((w + 12) * 6, (h + 12) * 5), 'black')
for i, m in enumerate(im): c.paste(m, ((i % 6) * (w + 12), (i // 6) * (h + 12)))
c.save('boards.png')
