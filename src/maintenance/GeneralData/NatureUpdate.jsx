import GeneralDataUtils from '../../components/utils/GeneralDataUtils';

const NatureOfUpdate = () => {
  const config = {
    tableName: 'NatureOfUpdate',
    title: 'NatureOfUpdate',
    singularTitle: '',
    codePrefix: 'NOU',
    codeField: 'NatureOfUpdateCode',
    nameField: 'NatureOfUpdate',
    placeholder: 'Enter NatureOfUpdate'
  };

  return <GeneralDataUtils config={config} />;
};

export default NatureOfUpdate;