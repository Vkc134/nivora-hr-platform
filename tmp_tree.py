import os

def generate_tree(startpath):
    tree = []
    for root, dirs, files in os.walk(startpath):
        # Exclude directories
        dirs[:] = [d for d in dirs if d not in ['.git', 'node_modules', '.venv', '__pycache__', 'dist', '.gemini', '.vscode']]
        
        level = root.replace(startpath, '').count(os.sep)
        indent = ' ' * 4 * (level)
        tree.append(f'{indent}{os.path.basename(root)}/')
        sub_indent = ' ' * 4 * (level + 1)
        for f in files:
            if f not in ['bun.lockb', 'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock']:
                tree.append(f'{sub_indent}{f}')
    return "\n".join(tree)

base_path = r'c:\Users\donth\Downloads\career-compass-ai-main\career-compass-ai-main'
tree_structure = generate_tree(base_path)
print(tree_structure)
