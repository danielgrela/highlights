// src/utils/shareUtils.ts
import { Share } from 'react-native';

interface ShareContentProps {
  url: string;
  title: string;
  text: string; 
}
export const shareAppInvitation = async ({text, url, title} : ShareContentProps) => {
  try {
    const result = await Share.share({
      message: text + '\n' + url,
      url: url,
      title: title,
    });

    if (result.action === Share.sharedAction) {
      if (result.activityType) {
        console.log('Compartido vía', result.activityType);
      } else {
        console.log('Compartido exitosamente');
      }
    } else if (result.action === Share.dismissedAction) {
      console.log('El usuario canceló');
    }
  } catch (error: any) {
    console.error('Error sharing content: ', error.message);
  }
};