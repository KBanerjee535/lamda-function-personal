#!/bin/bash
# set -x

rm -rf dist
node esbuild.js

REGION=ap-south-1

# Set region for deployment
echo "Deploying to region: $REGION"

cd dist

# Get all function directories in dist
function_dirs=()
i=1
echo "Available functions to deploy:"
echo "-----------------------------"
for dir in */ ; do
  # Remove trailing slash from the directory name
  dir_name=${dir%/}
  function_dirs+=("$dir_name")
  echo "  $i) $dir_name"
  ((i++))
done
echo "  $i) All functions"
echo "-----------------------------"

# Ask user to select which function to deploy
read -p "Enter the number of the function you want to deploy: " selection

# Validate input and deploy selected function(s)
if [[ "$selection" =~ ^[0-9]+$ ]] && [ "$selection" -le $i ]; then
  if [ "$selection" -eq $i ]; then
    # Deploy all functions
    for dir_name in "${function_dirs[@]}"; do
      echo "Deploying $dir_name..."
      
      # Create a zip file for the current directory
      cd "$dir_name"
      zip -r ../../"$dir_name".zip . -x .DS_Store
      cd ..
      
      # Update function code
      aws lambda update-function-code --region $REGION --function-name "$dir_name" --zip-file fileb://../"$dir_name".zip > /dev/null 2>&1
      echo "$dir_name function code updated successfully!"
      
      # Remove the temporary zip file
      rm ../$dir_name.zip
    done
  else
    # Deploy only the selected function
    index=$((selection-1))
    dir_name=${function_dirs[$index]}
    echo "Deploying $dir_name..."
    
    # Create a zip file for the selected directory
    cd "$dir_name"
    zip -r ../../"$dir_name".zip . -x .DS_Store
    cd ..
    
    # Update function code
    aws lambda update-function-code --region $REGION --function-name "$dir_name" --zip-file fileb://../"$dir_name".zip > /dev/null 2>&1
    echo "$dir_name function code updated successfully!"
    
    # Remove the temporary zip file
    rm ../$dir_name.zip
  fi
else
  echo "Invalid selection. Exiting."
  exit 1
fi

cd ..
