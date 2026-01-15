import GeneralDataUtils from '../../components/utils/GeneralDataUtils';

const CounteringPolicy = () => {
  const config = {
    tableName: 'CounteringPolicy',
    title: 'CounteringPolicy',
    singularTitle: '',
    codePrefix: 'CPOL',
    codeField: 'CounteringPolicyCode',
    nameField: 'CounteringPolicy',
    placeholder: 'Enter CounteringPolicy'
  };

  return <GeneralDataUtils config={config} />;
};

export default CounteringPolicy;